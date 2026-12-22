export const TIVA_BRAND = {
    name: 'Tiva Design',
    handle: '@tivadesign_',
    instagramUrl: 'https://www.instagram.com/tivadesign_/',
    whatsappNumber: '584242298761',
    whatsappDisplay: '0424-2298761',
    email: 'tivadesignve@gmail.com',
    tagline: 'Tu estudio digital de software y diseño.',
    schedule: 'Todos los días corrido hasta las 10:00 p.m.',
    heroImage: '/images/hero-mockup.jpg'
};

export const PAYMENT_INFO = {
    pagoMovil: {
        label: 'Pago Móvil (Tasa BCV)',
        bank: 'Banco de Venezuela (0102)',
        phone: '0412-7593226',
        idNumber: '33.255.512'
    },
    binance: {
        label: 'Binance Pay',
        payId: '1265542141'
    },
    zinli: {
        label: 'Zinli',
        email: 'david.lopez.20082@gmail.com'
    }
};

export const STORE_CATEGORIES = [
    { id: 'software', code: '01', label: 'Software Pago Único', short: 'Software' },
    { id: 'combos', code: '02', label: 'Combos de Ahorro', short: 'Combos' },
    { id: 'diseno', code: '03', label: 'Diseño & Edición', short: 'Diseño' },
    { id: 'ads', code: '04', label: 'Planes Meta Ads', short: 'Meta Ads' }
];

export const META_ADS_PLANS = [
    { id: 'ads-4d', days: 4, reach: '3.000 a 9.000 personas', priceUsd: 20, badge: null },
    { id: 'ads-5d', days: 5, reach: '4.600 a 12.000 personas', priceUsd: 21, badge: null },
    { id: 'ads-6d', days: 6, reach: '5.600 a 14.000 personas', priceUsd: 22, badge: null },
    { id: 'ads-7d', days: 7, reach: '6.600 a 16.000 personas', priceUsd: 23, badge: 'MÁS PEDIDO' },
    { id: 'ads-8d', days: 8, reach: '7.600 a 18.000 personas', priceUsd: 24, badge: null },
    { id: 'ads-9d', days: 9, reach: '8.600 a 20.000 personas', priceUsd: 25, badge: 'MÁXIMO ALCANCE' }
];

export const STORE_PRODUCTS = [
    // 01 · SOFTWARE PAGO ÚNICO
    {
        id: 'adobe-2027',
        category: 'software',
        code: 'SW-01',
        name: 'Paquete Adobe Creative Cloud 2027',
        shortName: 'Adobe',
        tagline: 'Suite creativa completa preactivada de por vida',
        priceUsd: 7,
        compareAtUsd: null,
        badge: 'MÁS VENDIDO',
        osLabel: 'Windows & Mac',
        osOptions: ['Windows', 'Mac'],
        deliveryType: 'Google Drive + Guía paso a paso',
        image: '/images/adobe-2027.jpg',
        description:
            'Accede a las herramientas líderes de diseño, edición de video y retoque fotográfico con un solo pago, sin suscripciones mensuales.',
        highlights: [
            'Photoshop, Illustrator, Premiere Pro, After Effects, InDesign, Audition y más',
            'Edición más reciente 2027 preactivada de por vida',
            'Descarga directa por Google Drive + guía rápida de instalación',
            'Garantía de uso e instalación con soporte Tiva Design'
        ],
        upsellId: 'capcut-pro'
    },
    {
        id: 'office-pro',
        category: 'software',
        code: 'SW-02',
        name: 'Microsoft Office Pro',
        shortName: 'Office',
        tagline: 'Suite completa con instalación remota incluida',
        priceUsd: 15,
        compareAtUsd: 20,
        badge: 'INSTALACIÓN REMOTA',
        osLabel: 'Solo Windows',
        osOptions: ['Windows'],
        deliveryType: 'Instalación remota asistida vía AnyDesk',
        image: '/images/office-pro.jpg',
        description:
            'Cero complicaciones técnicas: nos conectamos de forma segura a tu PC, limpiamos versiones anteriores y dejamos tu Office activado de por vida en minutos.',
        highlights: [
            'Word, Excel, PowerPoint, Outlook, Access, OneNote y Publisher',
            'Instalación y activación remota incluida por AnyDesk',
            'Licencia activa de por vida sin pagos recurrentes',
            'Verificas todo funcionando al 100% con garantía asegurada'
        ],
        upsellId: 'adobe-2027'
    },
    {
        id: 'autodesk-2027',
        category: 'software',
        code: 'SW-03',
        name: 'Paquete Autodesk 2027',
        shortName: 'Autodesk 2027',
        tagline: 'Arquitectura, ingeniería y modelado 3D profesional',
        priceUsd: 6,
        compareAtUsd: null,
        badge: 'EDICIÓN 2027',
        osLabel: 'Windows & Mac',
        osOptions: ['Windows', 'Mac'],
        deliveryType: 'Google Drive + Manual paso a paso',
        image: '/images/autodesk-2027.jpg',
        description:
            'Pack completo para arquitectos, ingenieros civiles y diseñadores 3D con las versiones 2027 listas para descargar e instalar.',
        highlights: [
            'Incluye AutoCAD 2027, Revit 2027, 3ds Max 2027 y Maya 2027',
            'Pago único sin mensualidades ni vencimientos',
            'Descarga directa desde Google Drive de Tiva Design',
            'Manual de instalación paso a paso + garantía'
        ],
        upsellId: 'adobe-2027'
    },
    {
        id: 'corel-2027',
        category: 'software',
        code: 'SW-04',
        name: 'CorelDRAW Suite 2027',
        shortName: 'CorelDRAW',
        tagline: 'Ilustración vectorial, imprenta y rotulación técnica',
        priceUsd: 5,
        compareAtUsd: null,
        badge: 'WIN & MAC',
        osLabel: 'Windows & Mac',
        osOptions: ['Windows', 'Mac'],
        deliveryType: 'Google Drive + Manual y video guía',
        image: '/images/coreldraw-2027.jpg',
        description:
            'La herramienta indispensable para imprentas, sublimación, corte láser y diseño vectorial profesional en su versión 2027.',
        highlights: [
            'CorelDRAW Technical / Graphics Suite 2027 preactivado',
            'Compatible con Windows y macOS',
            'Incluye manual escrito + video tutorial de configuración',
            'Un solo pago con garantía de uso e instalación'
        ],
        upsellId: 'adobe-2027'
    },
    {
        id: 'capcut-pro',
        category: 'software',
        code: 'SW-05',
        name: 'CapCut Pro PC',
        shortName: 'CapCut Pro',
        tagline: 'Edición rápida de Reels y videos con funciones PRO',
        priceUsd: 4,
        compareAtUsd: null,
        badge: 'EXCLUSIVO WINDOWS',
        osLabel: 'Solo Windows',
        osOptions: ['Windows'],
        deliveryType: 'Google Drive + Manual paso a paso',
        image: '/images/capcut-pro.jpg',
        description:
            'Desbloquea efectos, transiciones, subtítulos y exportación avanzada en PC sin iniciar sesión ni pagar suscripción mensual.',
        highlights: [
            'Todas las funciones PRO desbloqueadas para PC Windows',
            'No requiere cuenta ni inicio de sesión',
            'Instalación ligera y rápida desde Google Drive',
            'Pago único con garantía de uso e instalación'
        ],
        upsellId: 'adobe-2027'
    },

    // 02 · COMBOS DE AHORRO (muestran composición automática con tus cajas 3D)
    {
        id: 'combo-creativo',
        category: 'combos',
        code: 'CB-01',
        name: 'Combo Creativo Pro',
        shortName: 'Combo Creativo Pro',
        tagline: 'Adobe 2027 + CorelDRAW 2027 + CapCut Pro PC',
        priceUsd: 13,
        compareAtUsd: 16,
        badge: 'AHORRAS $3',
        osLabel: 'Solo Windows',
        osOptions: ['Windows'],
        deliveryType: 'Google Drive + Manuales completos',
        image: '/images/adobe-2027.jpg',
        bundleImages: ['/images/adobe-2027.jpg', '/images/coreldraw-2027.jpg'],
        description:
            'El arsenal completo para diseñadores gráficos, community managers y creadores de contenido en un solo pago.',
        highlights: [
            'Paquete Adobe Creative Cloud 2027 completo',
            'CorelDRAW Suite 2027 + CapCut Pro PC de por vida',
            'Ahorro inmediato de $3 USD frente a la compra individual',
            'Todos los manuales incluidos + garantía Tiva Design'
        ]
    },
    {
        id: 'combo-arquitectura',
        category: 'combos',
        code: 'CB-02',
        name: 'Combo Arquitectura & Diseño',
        shortName: 'Combo Arquitectura',
        tagline: 'Adobe Creative Cloud 2027 + Paquete Autodesk 2027',
        priceUsd: 11,
        compareAtUsd: 13,
        badge: 'AHORRAS $2',
        osLabel: 'Windows & Mac',
        osOptions: ['Windows', 'Mac'],
        deliveryType: 'Google Drive + Manuales completos',
        image: '/images/autodesk-2027.jpg',
        bundleImages: ['/images/autodesk-2027.jpg', '/images/adobe-2027.jpg'],
        description:
            'Diseñado para estudiantes y profesionales de arquitectura e ingeniería que combinan planos/3D con postproducción visual.',
        highlights: [
            'AutoCAD, Revit, 3ds Max y Maya 2027',
            'Suite Adobe 2027 (Photoshop, Illustrator, InDesign, Premiere y más)',
            'Disponible tanto para Windows como para Mac',
            'Descarga directa por Google Drive + garantía'
        ]
    },
    {
        id: 'combo-oficina',
        category: 'combos',
        code: 'CB-03',
        name: 'Combo Oficina & Creatividad',
        shortName: 'Combo Oficina + Adobe',
        tagline: 'Microsoft Office Pro (Remoto) + Adobe Creative Cloud 2027',
        priceUsd: 20,
        compareAtUsd: 22,
        badge: 'TODO EN UNO',
        osLabel: 'Solo Windows',
        osOptions: ['Windows'],
        deliveryType: 'Instalación remota Office + Drive Adobe',
        image: '/images/office-pro.jpg',
        bundleImages: ['/images/office-pro.jpg', '/images/adobe-2027.jpg'],
        description:
            'Equipa tu computadora de trabajo o estudio con toda la suite de oficina instalada remotamente por nosotros más la suite Adobe 2027.',
        highlights: [
            'Microsoft Office Pro completo con instalación vía AnyDesk incluida',
            'Paquete Adobe Creative Cloud 2027 preactivada',
            'Ahorro de $2 USD en un único pago al BCV, Binance o Zinli',
            'Garantía total en ambas suites'
        ]
    },

    // 03 · DISEÑO & EDICIÓN
    {
        id: 'flyer-individual',
        category: 'diseno',
        code: 'DS-01',
        name: 'Flyer / Post Profesional',
        shortName: 'Flyer Individual',
        tagline: 'Pieza gráfica de alto impacto lista para redes o pauta',
        priceUsd: 8,
        compareAtUsd: null,
        badge: 'ENTREGA RÁPIDA',
        osLabel: 'Formato 4:5 / 9:16',
        osOptions: [],
        deliveryType: 'Entrega digital en alta resolución (PNG/JPG)',
        image: '/images/diseno-flyer.jpg',
        description:
            'Diseño limpio con dirección visual moderna pensado para captar atención en Instagram, WhatsApp o campañas de Meta Ads.',
        highlights: [
            'Diseño personalizado acorde a la identidad de tu marca',
            'Adaptado a formato vertical Feed (4:5) o Historia (9:16)',
            'Incluye ronda de ajustes para aprobación final',
            'Ideal para lanzamientos, ofertas puntuales o anuncios'
        ]
    },
    {
        id: 'pack-emprendedor',
        category: 'diseno',
        code: 'DS-02',
        name: 'Pack Emprendedor (4 Flyers)',
        shortName: 'Pack 4 Flyers',
        tagline: 'Coherencia visual para tu marca a mejor precio por pieza',
        priceUsd: 28,
        compareAtUsd: 32,
        badge: 'AHORRAS $4',
        osLabel: '4 Piezas Gráficas',
        osOptions: [],
        deliveryType: 'Entrega digital organizada en alta resolución',
        image: '/images/diseno-pack4.jpg',
        description:
            'Cuatro piezas profesionales con línea gráfica unificada para darle presencia seria y consistente a tu negocio.',
        highlights: [
            '4 flyers / posts diseñados a medida ($7 USD c/u)',
            'Jerarquía visual orientada a conversión y lectura rápida',
            'Asesoría de copy corto para titulares',
            'Entrega coordinada directamente por WhatsApp'
        ]
    },
    {
        id: 'pack-marca',
        category: 'diseno',
        code: 'DS-03',
        name: 'Pack Marca Activa (6 Flyers + 2 Historias)',
        shortName: 'Pack Marca Activa',
        tagline: 'Cobertura visual completa para campañas y redes activas',
        priceUsd: 42,
        compareAtUsd: 48,
        badge: 'RECOMENDADO',
        osLabel: '8 Piezas Totales',
        osOptions: [],
        deliveryType: 'Entrega digital lista para publicar y pautar',
        image: '/images/diseno-marca.jpg',
        description:
            'Pensado para comercios y marcas personales que publican de forma constante y quieren elevar su imagen de cara al 2027.',
        highlights: [
            '6 posts principales + 2 adaptaciones estratégicas para Historias',
            'Sistema visual coherente (tipografía, color y retícula)',
            'Optimizado para rendimiento orgánico y Meta Ads',
            'Prioridad en tiempos de entrega'
        ]
    },
    {
        id: 'identidad-reels',
        category: 'diseno',
        code: 'DS-04',
        name: 'Identidad Visual & Edición de Reels',
        shortName: 'Diseño / Reels a Medida',
        tagline: 'Logotipos, branding completo y edición dinámica 9:16',
        priceUsd: 15,
        compareAtUsd: null,
        badge: 'DESDE $15',
        osLabel: 'Proyecto a Medida',
        osOptions: [],
        deliveryType: 'Cotización cerrada según alcance del proyecto',
        image: '/images/diseno-identidad.jpg',
        description:
            'Construimos tu logotipo e identidad visual desde cero o editamos tus Reels con ritmo ágil y subtítulos limpios.',
        highlights: [
            'Edición profesional de Reels 9:16 desde $15 USD',
            'Diseño de logotipos y manuales de marca personalizados',
            'Política transparente: 50% al iniciar y 50% contra entrega',
            'Agrégala al carrito para coordinar el briefing por WhatsApp'
        ]
    }
];

export const STORE_PROCESS_STEPS = [
    {
        step: '01',
        title: 'Arma tu pedido',
        description:
            'Elige tus programas, combos, diseños o días de pauta Meta Ads y verifica el total automático en USD y Bs a tasa BCV.'
    },
    {
        step: '02',
        title: 'Envía por WhatsApp',
        description:
            'Con un clic generamos tu orden con código de seguimiento y abrimos nuestro WhatsApp con todo el detalle listo.'
    },
    {
        step: '03',
        title: 'Entrega inmediata',
        description:
            'Validamos tu pago y te damos acceso directo a Google Drive (o agendamos tu instalación remota de Office en minutos).'
    }
];

export const STORE_FAQS = [
    {
        q: '¿Los programas de software son realmente de pago único?',
        a: 'Sí. Adobe, Office, Autodesk, CorelDRAW y CapCut Pro se adquieren con un único pago, sin mensualidades ni cobros sorpresa.'
    },
    {
        q: '¿Cómo funciona la tasa de cambio en Bolívares?',
        a: 'Nuestra tienda consulta automáticamente la tasa oficial del BCV para que siempre veas el monto exacto. Además, el precio en USD no cambia si pagas por Pago Móvil, Binance Pay o Zinli.'
    },
    {
        q: '¿Qué programas son compatibles con Mac?',
        a: 'Contamos con versiones para Windows y Mac en Paquete Adobe, Paquete Autodesk 2027 y CorelDRAW 2027. Microsoft Office Pro y CapCut Pro son exclusivos para Windows.'
    },
    {
        q: '¿Quién realiza la instalación?',
        a: 'Microsoft Office Pro ($15) incluye instalación remota completa por AnyDesk hecha por nuestro equipo. El resto de los paquetes incluye descarga directa en Google Drive con manual paso a paso y garantía.'
    }
];
export const STORE_TRUST_METRICS = [
    { value: '+200', label: 'Clientes activos' },
    { value: '5 min', label: 'Entrega promedio Drive' },
    { value: '100%', label: 'Garantía de activación' },
    { value: '10 p.m.', label: 'Atención todos los días' }
];

export const STORE_TESTIMONIALS = [
    {
        id: 'rev-1',
        name: 'Andrés M.',
        service: 'Paquete Adobe 2027 · Mac',
        quote:
            'Excelente atención. Pagué por Pago Móvil y a los 5 minutos ya tenía el Drive con Photoshop e Illustrator instalados sin problemas.'
    },
    {
        id: 'rev-2',
        name: 'Valeria R.',
        service: 'Microsoft Office Pro · Remoto',
        quote:
            'Súper confiables. Se conectaron por AnyDesk, me limpiaron el Office viejo y en 15 minutos ya tenía todo activado y funcionando.'
    },
    {
        id: 'rev-3',
        name: 'Luis G.',
        service: 'Pack 4 Flyers + Meta Ads',
        quote:
            'Me encantó el diseño limpio que hicieron para mi negocio y la campaña empezó a traer mensajes desde el primer día. 100% recomendados.'
    }
];