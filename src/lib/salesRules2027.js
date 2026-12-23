const MS_PER_DAY = 86400000;
// Lunes 11 de enero de 2027 = inicio de la Semana 2 (Semana 1 agrupa del 1 al 10 de enero)
const WEEK_2_MONDAY_UTC = Date.UTC(2027, 0, 11);
const SHORT_MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function toIsoDateUTC(ms) {
    const d = new Date(ms);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function toHumanDateUTC(ms) {
    const d = new Date(ms);
    return `${String(d.getUTCDate()).padStart(2, '0')} ${SHORT_MONTHS[d.getUTCMonth()]}`;
}

export function getTodayLocalIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

/**
 * Calendario oficial 2027:
 * - Semana 1: Vie 01 Ene – Dom 10 Ene 2027 (agrupa 1-3 Ene en la primera semana laboral)
 * - Semana 2+: Lunes a Domingo exactos
 */
export function get2027WeekIdFromDate(dateStr) {
    if (!dateStr) return getCurrent2027WeekId();
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return 1;
    const targetUTC = Date.UTC(y, m - 1, d);
    if (targetUTC < WEEK_2_MONDAY_UTC) return 1;
    const diffDays = Math.floor((targetUTC - WEEK_2_MONDAY_UTC) / MS_PER_DAY);
    return 2 + Math.floor(diffDays / 7);
}

export function getCurrent2027WeekId() {
    return get2027WeekIdFromDate(getTodayLocalIso());
}

export function get2027WeekRange(weekId) {
    const id = Math.max(1, Number(weekId) || 1);
    if (id === 1) {
        return {
            id: 1,
            start: '2027-01-01',
            end: '2027-01-10',
            shortRange: '01 Ene – 10 Ene',
            rangeText: '01 Ene – 10 Ene 2027'
        };
    }
    const startMs = WEEK_2_MONDAY_UTC + (id - 2) * 7 * MS_PER_DAY;
    const endMs = startMs + 6 * MS_PER_DAY;
    const endYear = new Date(endMs).getUTCFullYear();
    return {
        id,
        start: toIsoDateUTC(startMs),
        end: toIsoDateUTC(endMs),
        shortRange: `${toHumanDateUTC(startMs)} – ${toHumanDateUTC(endMs)}`,
        rangeText: `${toHumanDateUTC(startMs)} – ${toHumanDateUTC(endMs)} ${endYear}`
    };
}

export function get2027WeeksList(sales = []) {
    const currentId = getCurrent2027WeekId();
    const maxSalesWeek = sales.reduce((max, s) => {
        const wid = Number(s.week_id || 1);
        return wid > max ? wid : max;
    }, 1);
    // Muestra al menos 4 semanas iniciales para navegar cómodo desde el arranque
    const totalWeeks = Math.max(4, currentId, maxSalesWeek);
    const weeks = [];
    for (let i = 1; i <= totalWeeks; i += 1) {
        weeks.push(get2027WeekRange(i));
    }
    return weeks;
}

/**
 * Regla de comisiones 2027:
 * - Software y Combos de Software -> 15% para el vendedor
 * - Diseño Gráfico (Flyers, Packs, Identidad, Reels) y Meta Ads -> 0% (venta directa de dirección)
 */
const AGENCY_REGEX =
    /flyer|pack\s*4|pack\s*emprendedor|pack\s*marca|identidad|reel|logo|meta\s*ads|publicidad|pauta|campa[ñn]a/i;

export function isSoftwareCommissionable(productName = '') {
    const text = String(productName || '').trim();
    if (!text) return true;
    if (/combo/i.test(text)) return true;
    if (AGENCY_REGEX.test(text)) return false;
    if (/dise[ñn]o/i.test(text)) return false;
    return true;
}

export function getProductLine(productName = '') {
    return isSoftwareCommissionable(productName) ? 'software' : 'agencia';
}

export function calculateCommissionUsd(productName, priceUsd) {
    const price = Number(priceUsd || 0);
    if (price <= 0) return 0;
    if (!isSoftwareCommissionable(productName)) return 0;
    return Number((price * 0.15).toFixed(2));
}

/**
 * Calcula comisión exacta para pedidos provenientes del carrito web (soporta carritos mixtos:
 * si un cliente compra Adobe + Flyer, comisiona 15% solo por Adobe y 0% por el Flyer).
 */
export function calculateOrderCommissionUsd(order) {
    if (Array.isArray(order?.items) && order.items.length > 0) {
        const softwareSubtotal = order.items.reduce((acc, item) => {
            const name = item.name || item.shortName || '';
            const isSw =
                item.category === 'software' ||
                item.category === 'combos' ||
                isSoftwareCommissionable(name);
            if (!isSw) return acc;
            return acc + Number(item.priceUsd || 0) * Number(item.qty || 1);
        }, 0);
        return Number((softwareSubtotal * 0.15).toFixed(2));
    }
    return calculateCommissionUsd(order?.summary_product, order?.total_usd);
}

/**
 * Cola de entregas técnicas para Dirección:
 * Marca como 'pending' las ventas que requieren intervención de David:
 * - Office Pro / Combo Oficina (instalación remota vía AnyDesk)
 * - Diseño Gráfico / Flyers / Identidad / Reels
 * - Planes Meta Ads
 */
export function needsTechnicalDelivery(productName = '') {
    const text = String(productName || '');
    if (/office|oficina/i.test(text)) return true;
    if (!isSoftwareCommissionable(text)) return true;
    return false;
}

export function getInitialDeliveryStatus(productName = '') {
    return needsTechnicalDelivery(productName) ? 'pending' : 'done';
}

export function buildDeliveryReplyText(clientName, productName) {
    const firstName = String(clientName || '').trim().split(' ')[0] || '';
    if (/office|oficina/i.test(productName || '')) {
        return (
            `¡Pago confirmado, ${firstName}! ✅\n\n` +
            `Ya registramos tu *${productName}*. Por favor indícanos tu código de *AnyDesk* cuando estés frente a la PC para conectarnos y dejarlo activado de por vida 🚀`
        );
    }
    if (!isSoftwareCommissionable(productName)) {
        return (
            `¡Pago confirmado, ${firstName}! ✅\n\n` +
            `Ya registramos tu solicitud de *${productName}*. Nuestro equipo creativo se pone en marcha de inmediato para coordinar el briefing y entrega 🎨🚀`
        );
    }
    return (
        `¡Pago confirmado, ${firstName}! ✅\n\n` +
        `Ya habilitamos tu acceso en Google Drive para *${productName}* con la guía paso a paso incluida. Revisa tu correo (también en "Compartidos conmigo") y avísanos cualquier duda 🚀`
    );
}