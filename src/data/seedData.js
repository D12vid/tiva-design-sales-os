export const PRODUCT_CATALOG = [
    { name: 'Adobe', defaultPrice: 7.0, defaultBs: 7000, category: 'Software Pago Único' },
    { name: 'Office', defaultPrice: 15.0, defaultBs: 15000, category: 'Software Remoto' },
    { name: 'Autodesk 2027', defaultPrice: 6.0, defaultBs: 6000, category: 'Software Pago Único' },
    { name: 'CorelDRAW', defaultPrice: 5.0, defaultBs: 5000, category: 'Software Pago Único' },
    { name: 'CapCut Pro', defaultPrice: 4.0, defaultBs: 4000, category: 'Software Pago Único' },
    { name: 'Combo Creativo Pro', defaultPrice: 13.0, defaultBs: 13000, category: 'Combos' },
    { name: 'Combo Arquitectura', defaultPrice: 11.0, defaultBs: 11000, category: 'Combos' },
    { name: 'Combo Oficina + Adobe', defaultPrice: 20.0, defaultBs: 20000, category: 'Combos' },
    { name: 'Flyer Individual', defaultPrice: 8.0, defaultBs: 8000, category: 'Diseño' },
    { name: 'Pack 4 Flyers', defaultPrice: 28.0, defaultBs: 28000, category: 'Diseño' },
    { name: 'Pack Marca Activa', defaultPrice: 42.0, defaultBs: 42000, category: 'Diseño' },
    { name: 'Plan Meta Ads', defaultPrice: 20.0, defaultBs: 20000, category: 'Meta Ads' }
];

export const PAYMENT_METHODS = ['Pago Móvil', 'Binance', 'Zinli', 'Transferencia'];
export const SALES_CHANNELS = [
    'Tienda Web',
    'Meta Ads',
    'Instagram @tivadesign_',
    'WhatsApp Directo',
    'Referido'
];

// Arranque limpio 1 de enero de 2027 (sin registros históricos de 2026)
export const INITIAL_SALES = [];
export const INITIAL_EXPENSES = [];
export const INITIAL_PAID_WEEKS = {};