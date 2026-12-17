const BCV_API_URL = 'https://ve.dolarapi.com/v1/dolares/oficial';
const CACHE_KEY = 'tiva_bcv_api_cache_v1';
const CACHE_TTL_MS = 2 * 60 * 60 * 1000; // 2 horas de caché local

export async function fetchOfficialBcvRate(fallbackRate = 1000, forceRefresh = false) {
    // 1. Revisar caché reciente para no saturar peticiones
    if (!forceRefresh) {
        try {
            const cachedRaw = localStorage.getItem(CACHE_KEY);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                const isFresh = Date.now() - cached.fetchedAt < CACHE_TTL_MS;
                if (isFresh && Number(cached.rate) > 0) {
                    return {
                        rate: Number(cached.rate),
                        updatedAt: cached.updatedAt,
                        source: 'cache'
                    };
                }
            }
        } catch {
            // Continuar a la consulta en vivo
        }
    }

    // 2. Consulta en vivo a la API oficial BCV con timeout de 6s
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
        const response = await fetch(BCV_API_URL, {
            method: 'GET',
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        const parsedRate = Number(data?.promedio || data?.venta || data?.precio);
        if (!Number.isFinite(parsedRate) || parsedRate <= 0) {
            throw new Error('Tasa inválida recibida de la API');
        }

        const roundedRate = Number(parsedRate.toFixed(2));
        const updatedAt = data?.fechaActualizacion || new Date().toISOString();

        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({
                rate: roundedRate,
                updatedAt,
                fetchedAt: Date.now()
            })
        );

        return {
            rate: roundedRate,
            updatedAt,
            source: 'api'
        };
    } catch (error) {
        clearTimeout(timeoutId);
        console.warn('[Tiva BCV API] Usando tasa de respaldo:', error?.message);
        return {
            rate: Number(fallbackRate) > 0 ? Number(fallbackRate) : 1000,
            updatedAt: null,
            source: 'fallback'
        };
    }
}

export function formatBs(usdAmount, rate) {
    const bs = Number(usdAmount || 0) * Number(rate || 0);
    return bs.toLocaleString('es-VE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}