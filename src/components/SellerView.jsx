import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Inbox,
    Zap,
    Calendar,
    Calculator,
    Check,
    XCircle,
    Mail,
    Laptop,
    Search,
    CheckCircle2,
    Clock,
    Edit3,
    Trash2,
    Save,
    X,
    Lock,
    SlidersHorizontal,
    Award,
    Wrench,
    MessageSquare,
    HardDrive
} from 'lucide-react';
import { PAYMENT_METHODS, SALES_CHANNELS } from '../data/seedData';
import {
    getDefault2027SaleDate,
    get2027WeekIdFromDate,
    getCurrent2027WeekId,
    get2027WeeksList,
    isSoftwareCommissionable,
    calculateCommissionUsd,
    calculateOrderCommissionUsd,
    needsTechnicalDelivery,
    getInitialDeliveryStatus,
    buildDeliveryReplyText
} from '../lib/salesRules2027';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

// PEGA AQUI TU URL DE GOOGLE APPS SCRIPT TERMINADA EN /exec (o configúrala en Render como VITE_DRIVE_DISPATCHER_URL)
const DRIVE_DISPATCHER_URL =
    import.meta.env.VITE_DRIVE_DISPATCHER_URL || 'https://script.google.com/macros/s/AKfycbymoLzZyom2hmoi69emi_WJg9KWmOOPuLc8p49Jitskuvi4TngPKMHzUawQ4yaXg20cBQ/exec';

function isDriveDeliveryProduct(productName = '') {
    return /adobe|autodesk|autocad|revit|maya|3ds|corel|capcut|combo/i.test(String(productName));
}

function detectDrivePackageKey(productName = '', osPlatform = '') {
    const prod = String(productName || '');
    const combined = `${prod} ${osPlatform || ''}`;
    if (/combo.*creativo/i.test(prod)) return 'combo_creativo';
    if (/combo.*arq/i.test(prod)) return 'combo_arq';
    if (/adobe/i.test(prod)) return /mac/i.test(combined) ? 'adobe_mac' : 'adobe_win';
    if (/autodesk|autocad|revit|maya|3ds/i.test(prod)) return 'autodesk';
    if (/corel/i.test(prod)) return 'corel';
    if (/capcut/i.test(prod)) return 'capcut';
    return 'adobe_win';
}

function buildDriveDispatcherUrl(confirmed) {
    if (!DRIVE_DISPATCHER_URL || DRIVE_DISPATCHER_URL.includes('PEGA_AQUI')) return '';
    if (!confirmed) return DRIVE_DISPATCHER_URL;

    const params = new URLSearchParams();
    if (confirmed.clientName) params.set('name', confirmed.clientName);
    if (confirmed.clientEmail) params.set('email', confirmed.clientEmail);
    params.set('pkg', detectDrivePackageKey(confirmed.product, confirmed.osPlatform));

    const separator = DRIVE_DISPATCHER_URL.includes('?') ? '&' : '?';
    return `${DRIVE_DISPATCHER_URL}${separator}${params.toString()}`;
}

const QUICK_PRODUCTS_SOFTWARE = [
    { name: 'Adobe', price: 7, tag: 'Win/Mac' },
    { name: 'Office', price: 15, tag: 'Remoto' },
    { name: 'Autodesk 2027', price: 6, tag: 'Win/Mac' },
    { name: 'CorelDRAW', price: 5, tag: 'Win/Mac' },
    { name: 'CapCut Pro', price: 4, tag: 'Win' },
    { name: 'Combo Creativo Pro', price: 13, tag: 'Combo' },
    { name: 'Combo Arquitectura', price: 11, tag: 'Combo' },
    { name: 'Combo Oficina + Adobe', price: 20, tag: 'Combo' }
];

const QUICK_PRODUCTS_AGENCY = [
    { name: 'Flyer Individual', price: 8, tag: 'Diseño' },
    { name: 'Pack 4 Flyers', price: 28, tag: 'Diseño' },
    { name: 'Pack Marca Activa', price: 42, tag: 'Diseño' },
    { name: 'Diseño / Reels a Medida', price: 15, tag: 'Diseño' },
    { name: 'Plan Meta Ads', price: 20, tag: 'Ads' }
];

export default function SellerView({
    sales,
    paidWeeks,
    pendingOrders = [],
    exchangeRate = 1000,
    onAddSale,
    onUpdateSale,
    onDeleteSale,
    onConfirmPendingOrder = () => { },
    onCancelPendingOrder = () => { },
    canDelete = false
}) {
    const currentWeekId = getCurrent2027WeekId();
    const weeksList = get2027WeeksList();
    const hasDispatcherConfigured =
        Boolean(DRIVE_DISPATCHER_URL) && !DRIVE_DISPATCHER_URL.includes('PEGA_AQUI');

    const [activeTab, setActiveTab] = useState(pendingOrders.length > 0 ? 'entrantes' : 'rapida');
    const [selectedWeekId, setSelectedWeekId] = useState(currentWeekId);
    const [showCalc, setShowCalc] = useState(false);
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [copiedKey, setCopiedKey] = useState('');
    const [justConfirmed, setJustConfirmed] = useState(null);

    // Estado del formulario rápido
    const [formData, setFormData] = useState({
        sale_date: getDefault2027SaleDate(),
        client_name: '',
        client_email: '',
        product: 'Adobe',
        price_usd: 7,
        amount_bs: Math.round(7 * exchangeRate),
        payment_method: 'Pago Móvil',
        channel: 'WhatsApp Directo'
    });
    const [manualBsOverride, setManualBsOverride] = useState(false);
    const [formError, setFormError] = useState('');
    const [savedFeedback, setSavedFeedback] = useState('');

    // Búsqueda y edición en "Mi Semana"
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editDraft, setEditDraft] = useState({});

    // Calculadora BCV
    const [calcUsd, setCalcUsd] = useState(7);
    const [calcBs, setCalcBs] = useState(Math.round(7 * exchangeRate));

    useEffect(() => {
        if (!manualBsOverride) {
            const autoBs = Math.round(Number(formData.price_usd || 0) * Number(exchangeRate || 1000));
            setFormData((prev) => ({ ...prev, amount_bs: autoBs }));
        }
        setCalcBs(Math.round(Number(calcUsd || 0) * Number(exchangeRate || 1000)));
    }, [exchangeRate, formData.price_usd, manualBsOverride, calcUsd]);

    const activeWeekObj =
        weeksList.find((w) => w.id === Number(selectedWeekId)) || weeksList[0];
    const isWeekPaid = Boolean(paidWeeks?.[selectedWeekId]);

    // Métricas de la semana seleccionada (solo software cuenta para comisión y bono)
    const currentWeekSales = sales.filter((s) => Number(s.week_id) === Number(selectedWeekId));
    const softwareWeekSales = currentWeekSales.filter((s) => isSoftwareCommissionable(s.product));
    const softwareCount = softwareWeekSales.length;
    const bonusUnlocked = softwareCount >= 15;
    const weekCommission = currentWeekSales.reduce(
        (acc, s) => acc + Number(s.commission_usd || 0),
        0
    );
    const totalPayout = weekCommission + (bonusUnlocked ? 10 : 0);

    const filteredSales = currentWeekSales.filter(
        (s) =>
            (s.client_name || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.product || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.payment_method || '').toLowerCase().includes(search.toLowerCase())
    );

    const handleCopy = (key, text) => {
        if (!text) return;
        navigator.clipboard?.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(''), 1800);
    };

    const handleSelectQuickProduct = (prod) => {
        setManualBsOverride(false);
        setFormData((prev) => ({
            ...prev,
            product: prod.name,
            price_usd: prod.price,
            amount_bs: Math.round(prod.price * Number(exchangeRate || 1000))
        }));
    };

    const handleSubmitQuickSale = (e) => {
        e.preventDefault();
        if (!formData.client_name.trim()) {
            setFormError('Escribe el nombre del cliente.');
            return;
        }
        const price = Number(formData.price_usd);
        const amountBs = Number(formData.amount_bs);
        if (price <= 0 || amountBs <= 0) {
            setFormError('El precio en USD y el monto en Bs deben ser mayores a cero.');
            return;
        }

        setFormError('');
        const computedWeek = get2027WeekIdFromDate(formData.sale_date);
        const commission = calculateCommissionUsd(formData.product, price);
        const deliveryStatus = getInitialDeliveryStatus(formData.product);

        onAddSale({
            sale_date: formData.sale_date,
            week_id: computedWeek,
            client_name: formData.client_name.trim(),
            client_email: formData.client_email.trim() || null,
            product: formData.product,
            price_usd: price,
            amount_bs: amountBs,
            payment_method: formData.payment_method,
            channel: formData.channel,
            commission_usd: commission,
            delivery_status: deliveryStatus,
            is_template_row: false
        });

        setJustConfirmed({
            clientName: formData.client_name.trim(),
            clientEmail: formData.client_email.trim(),
            product: formData.product,
            osPlatform: ''
        });
        setSelectedWeekId(computedWeek);
        setManualBsOverride(false);
        setFormData((prev) => ({ ...prev, client_name: '', client_email: '' }));
        setSavedFeedback('Venta registrada correctamente');
        setTimeout(() => setSavedFeedback(''), 2500);
    };

    const handleConfirmOrderClick = async (order) => {
        await onConfirmPendingOrder(order);
        setJustConfirmed({
            clientName: order.client_name,
            clientEmail: order.client_email || '',
            product: order.summary_product,
            osPlatform: order.os_platform || ''
        });
    };

    const startEdit = (sale) => {
        setEditingId(sale.id);
        setEditDraft({ ...sale });
    };

    const saveEdit = () => {
        if (!editDraft.client_name?.trim() || Number(editDraft.price_usd) <= 0) return;
        const price = Number(editDraft.price_usd);
        onUpdateSale({
            ...editDraft,
            client_name: editDraft.client_name.trim(),
            price_usd: price,
            amount_bs: Number(editDraft.amount_bs),
            commission_usd: calculateCommissionUsd(editDraft.product, price)
        });
        setEditingId(null);
    };

    const formCommissionPreview = calculateCommissionUsd(formData.product, formData.price_usd);
    const formIsSoftware = isSoftwareCommissionable(formData.product);
    const formNeedsTech = needsTechnicalDelivery(formData.product);
    const confirmedDispatcherUrl = justConfirmed ? buildDriveDispatcherUrl(justConfirmed) : '';

    return (
        <div className="space-y-5">
            {/* CABECERA COMPACTA DE PROGRESO SEMANAL */}
            <div className="rounded-3xl border border-[#A3E635]/20 bg-[#0A1513] p-4 shadow-xl sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#A3E635]">
                                SEMANA {selectedWeekId} · {activeWeekObj?.rangeText}
                            </span>
                            {isWeekPaid ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3" /> PAGADA
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#A3E635]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                    <Clock className="h-3 w-3" /> EN CURSO
                                </span>
                            )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                            <p className="font-mono text-2xl font-extrabold text-white sm:text-3xl">
                                ${totalPayout.toFixed(2)}{' '}
                                <span className="text-xs font-semibold text-slate-400">USD a cobrar</span>
                            </p>
                            <span className="font-mono text-xs font-bold text-[#A3E635]">
                                ≈ {Math.round(totalPayout * exchangeRate).toLocaleString('es-VE')} Bs
                            </span>
                        </div>
                    </div>

                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:min-w-[260px]">
                        <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1.5 text-slate-300">
                                <Award className={`h-4 w-4 ${bonusUnlocked ? 'text-[#A3E635]' : 'text-slate-500'}`} />
                                Meta Bono $10 (Software)
                            </span>
                            <span className="font-mono font-extrabold text-[#A3E635]">
                                {softwareCount} / 15
                            </span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#050807] p-0.5">
                            <div
                                className="h-full rounded-full bg-[#A3E635] transition-all duration-500"
                                style={{ width: `${Math.min(100, (softwareCount / 15) * 100)}%` }}
                            />
                        </div>
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                            <span>Comisión 15%: ${weekCommission.toFixed(2)}</span>
                            <span>
                                {bonusUnlocked
                                    ? '¡Bono $10 desbloqueado!'
                                    : `Faltan ${Math.max(0, 15 - softwareCount)} ventas`}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* BARRA DE ACCIÓN POST-CONFIRMACIÓN */}
            <AnimatePresence>
                {justConfirmed && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#A3E635]/40 bg-[#083335]/60 px-4 py-3"
                    >
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#A3E635] text-[#050807]">
                                <Check className="h-4 w-4 stroke-[3]" />
                            </span>
                            <div className="text-xs">
                                <p className="font-bold text-white">
                                    Venta confirmada: {justConfirmed.clientName} ({justConfirmed.product})
                                </p>
                                <p className="text-[11px] text-slate-300">
                                    Acciones rápidas para completar la entrega en segundos:
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {hasDispatcherConfigured && isDriveDeliveryProduct(justConfirmed.product) && (
                                <a
                                    href={confirmedDispatcherUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#A3E635]/60 bg-[#050807] px-3 py-1.5 text-xs font-extrabold text-[#A3E635] shadow-sm transition hover:bg-[#A3E635]/15"
                                >
                                    <HardDrive className="h-3.5 w-3.5" />
                                    Enviar Drive
                                </a>
                            )}

                            {justConfirmed.clientEmail && (
                                <button
                                    onClick={() => handleCopy('confirmed-mail', justConfirmed.clientEmail)}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#050807] px-3 py-1.5 text-xs font-bold text-white hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                                >
                                    {copiedKey === 'confirmed-mail' ? (
                                        <>
                                            <Check className="h-3.5 w-3.5 text-[#A3E635]" /> Gmail copiado
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="h-3.5 w-3.5 text-[#A3E635]" /> Copiar Gmail
                                        </>
                                    )}
                                </button>
                            )}

                            <button
                                onClick={() =>
                                    handleCopy(
                                        'confirmed-msg',
                                        buildDeliveryReplyText(justConfirmed.clientName, justConfirmed.product)
                                    )
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#A3E635] px-3 py-1.5 text-xs font-extrabold text-[#050807] hover:brightness-105"
                            >
                                {copiedKey === 'confirmed-msg' ? (
                                    <>
                                        <Check className="h-3.5 w-3.5 stroke-[3]" /> Mensaje copiado
                                    </>
                                ) : (
                                    <>
                                        <MessageSquare className="h-3.5 w-3.5" /> Copiar respuesta WhatsApp
                                    </>
                                )}
                            </button>

                            <button
                                onClick={() => setJustConfirmed(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* NAVEGACIÓN EN 3 PESTAÑAS + ACCESOS RÁPIDOS */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="grid w-full grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0A1513] p-1.5 sm:flex sm:w-auto">
                    {[
                        { id: 'entrantes', label: 'Entrantes', icon: Inbox, count: pendingOrders.length },
                        { id: 'rapida', label: 'Venta Rápida', icon: Zap, count: null },
                        { id: 'semana', label: 'Mi Semana', icon: Calendar, count: currentWeekSales.length }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${active ? 'text-[#050807]' : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="sellerActiveTab"
                                        transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                                        className="absolute inset-0 rounded-xl bg-[#A3E635]"
                                    />
                                )}
                                <span className="relative z-10 flex items-center gap-1.5">
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{tab.label}</span>
                                    {tab.count !== null && tab.count > 0 && (
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${active
                                                ? 'bg-[#050807] text-[#A3E635]'
                                                : tab.id === 'entrantes'
                                                    ? 'bg-rose-500 text-white'
                                                    : 'bg-white/10 text-slate-300'
                                                }`}
                                        >
                                            {tab.count}
                                        </span>
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {hasDispatcherConfigured && (
                        <a
                            href={DRIVE_DISPATCHER_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#A3E635]/30 bg-[#0A1513] px-3.5 py-2 text-xs font-bold text-[#A3E635] transition hover:border-[#A3E635] hover:bg-[#A3E635]/10"
                        >
                            <HardDrive className="h-3.5 w-3.5" />
                            Despachador Drive
                        </a>
                    )}

                    <button
                        onClick={() => setShowCalc(!showCalc)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${showCalc
                            ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                            : 'border-white/10 bg-[#0A1513] text-slate-300 hover:border-white/25 hover:text-white'
                            }`}
                    >
                        <Calculator className="h-3.5 w-3.5 text-[#A3E635]" />
                        Calculadora BCV
                    </button>
                </div>
            </div>

            {/* CALCULADORA BCV DESPLEGABLE */}
            <AnimatePresence>
                {showCalc && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="rounded-2xl border border-[#A3E635]/25 bg-[#0A1513] p-4">
                            <div className="mb-3 flex items-center justify-between text-xs">
                                <span className="font-bold text-white">Conversor Rápido BCV</span>
                                <span className="font-mono text-[#A3E635]">
                                    1 USD = {Number(exchangeRate).toFixed(2)} Bs
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:max-w-md">
                                <div>
                                    <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                                        Dólares (USD)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={calcUsd}
                                        onChange={(e) => {
                                            const u = e.target.value;
                                            setCalcUsd(u);
                                            setCalcBs(Math.round(Number(u || 0) * exchangeRate));
                                        }}
                                        className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 font-mono text-sm font-bold text-white focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block font-mono text-[10px] uppercase text-slate-400">
                                        Bolívares (Bs)
                                    </label>
                                    <input
                                        type="number"
                                        step="1"
                                        value={calcBs}
                                        onChange={(e) => {
                                            const b = e.target.value;
                                            setCalcBs(b);
                                            setCalcUsd(
                                                exchangeRate > 0 ? Number((Number(b || 0) / exchangeRate).toFixed(2)) : 0
                                            );
                                        }}
                                        className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 font-mono text-sm font-extrabold text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* CONTENIDO DE LAS 3 PESTAÑAS */}
            <AnimatePresence mode="wait">
                {/* PESTAÑA 1: PEDIDOS ENTRANTES */}
                {activeTab === 'entrantes' && (
                    <motion.div
                        key="tab-entrantes"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                    >
                        {pendingOrders.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0A1513]/60 px-6 py-14 text-center">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#050807] text-slate-500">
                                    <Inbox className="h-6 w-6" />
                                </div>
                                <p className="mt-3 text-sm font-bold text-white">Sin pedidos pendientes</p>
                                <p className="mt-1 max-w-sm text-xs text-slate-400">
                                    Cada vez que un cliente arme su carrito en la tienda web, su orden aparecerá aquí
                                    automáticamente lista para confirmar en 1 clic.
                                </p>
                                <button
                                    onClick={() => setActiveTab('rapida')}
                                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#A3E635] px-4 py-2 text-xs font-extrabold text-[#050807]"
                                >
                                    <Zap className="h-3.5 w-3.5" /> Registrar venta manual
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {pendingOrders.map((order) => {
                                    const estCommission = calculateOrderCommissionUsd(order);
                                    const isTech = needsTechnicalDelivery(order.summary_product);
                                    return (
                                        <div
                                            key={order.id}
                                            className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1513] p-5 transition hover:border-[#A3E635]/35"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="rounded-lg bg-[#A3E635]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                                        {order.order_code}
                                                    </span>
                                                    <span className="font-mono text-[10px] font-semibold text-slate-400">
                                                        {order.payment_method}
                                                    </span>
                                                </div>

                                                <p className="mt-3 text-base font-extrabold text-white">
                                                    {order.client_name}
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-[#A3E635]">
                                                    {order.summary_product}
                                                </p>

                                                <div className="mt-3 space-y-1.5 rounded-xl border border-white/5 bg-[#050807] p-3 text-[11px]">
                                                    {order.client_email && (
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="flex items-center gap-1.5 truncate text-slate-300">
                                                                <Mail className="h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                                                                <span className="truncate">{order.client_email}</span>
                                                            </span>
                                                            <button
                                                                onClick={() => handleCopy(`em-${order.id}`, order.client_email)}
                                                                className="shrink-0 font-mono text-[10px] font-bold text-[#A3E635] hover:underline"
                                                            >
                                                                {copiedKey === `em-${order.id}` ? 'OK' : 'Copiar'}
                                                            </button>
                                                        </div>
                                                    )}

                                                    {order.os_platform && (
                                                        <p className="flex items-center gap-1.5 text-slate-400">
                                                            <Laptop className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                                            Sistema / Ref: <strong className="text-slate-200">{order.os_platform}</strong>
                                                        </p>
                                                    )}

                                                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                        {estCommission > 0 ? (
                                                            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                                                +${estCommission.toFixed(2)} comisión
                                                            </span>
                                                        ) : (
                                                            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                                                                Venta Dirección (0%)
                                                            </span>
                                                        )}
                                                        {isTech && (
                                                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                                                                <Wrench className="h-2.5 w-2.5" /> Cola Técnica
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="mt-3 flex items-baseline justify-between">
                                                    <span className="font-mono text-xl font-extrabold text-white">
                                                        ${Number(order.total_usd).toFixed(2)} USD
                                                    </span>
                                                    <span className="font-mono text-xs font-semibold text-slate-400">
                                                        {Number(order.total_bs).toLocaleString('es-VE')} Bs
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    onClick={() => handleConfirmOrderClick(order)}
                                                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#A3E635] px-3 py-2.5 text-xs font-extrabold text-[#050807] shadow-md shadow-[#A3E635]/15 transition hover:brightness-105"
                                                >
                                                    <Check className="h-4 w-4 stroke-[3]" />
                                                    Confirmar Venta
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        if (
                                                            window.confirm(
                                                                `¿Descartar el pedido ${order.order_code} de ${order.client_name}?`
                                                            )
                                                        ) {
                                                            onCancelPendingOrder(order.id);
                                                        }
                                                    }}
                                                    title="Descartar pedido"
                                                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-rose-300 hover:bg-rose-500/20"
                                                >
                                                    <XCircle className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* PESTAÑA 2: REGISTRO RÁPIDO EN 3 TOQUES */}
                {activeTab === 'rapida' && (
                    <motion.div
                        key="tab-rapida"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 shadow-xl sm:p-6"
                    >
                        <form onSubmit={handleSubmitQuickSale} className="space-y-6">
                            <div>
                                <div className="mb-2.5 flex items-center justify-between">
                                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        01 · Software & Combos (Comisión 15%)
                                    </span>
                                    {savedFeedback && (
                                        <span className="rounded-full bg-[#A3E635]/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#A3E635]">
                                            ✓ {savedFeedback}
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    {QUICK_PRODUCTS_SOFTWARE.map((item) => {
                                        const active = formData.product === item.name;
                                        return (
                                            <button
                                                key={item.name}
                                                type="button"
                                                onClick={() => handleSelectQuickProduct(item)}
                                                className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition ${active
                                                    ? 'border-[#A3E635] bg-[#A3E635] text-[#050807] shadow-md shadow-[#A3E635]/20'
                                                    : 'border-white/10 bg-[#050807] text-white hover:border-[#A3E635]/40'
                                                    }`}
                                            >
                                                <div className="min-w-0 pr-1">
                                                    <p className="truncate text-xs font-extrabold">{item.name}</p>
                                                    <span
                                                        className={`font-mono text-[9px] uppercase ${active ? 'text-[#050807]/75' : 'text-slate-400'
                                                            }`}
                                                    >
                                                        {item.tag}
                                                    </span>
                                                </div>
                                                <span className="shrink-0 font-mono text-xs font-extrabold">
                                                    ${item.price}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="mt-4">
                                    <span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Servicios de Dirección — Diseño & Meta Ads (0% comisión vendedor)
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                        {QUICK_PRODUCTS_AGENCY.map((item) => {
                                            const active = formData.product === item.name;
                                            return (
                                                <button
                                                    key={item.name}
                                                    type="button"
                                                    onClick={() => handleSelectQuickProduct(item)}
                                                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${active
                                                        ? 'border-[#A3E635] bg-[#A3E635]/20 text-[#A3E635]'
                                                        : 'border-white/10 bg-[#050807] text-slate-300 hover:border-white/25'
                                                        }`}
                                                >
                                                    {item.name}{' '}
                                                    <span className="font-mono opacity-75">(${item.price})</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 md:grid-cols-12">
                                <div className="md:col-span-5">
                                    <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        02 · Nombre del Cliente *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ej. Carlos Mendoza"
                                        value={formData.client_name}
                                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                        className="w-full rounded-xl border border-white/15 bg-[#050807] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>

                                {formIsSoftware && (
                                    <div className="md:col-span-4">
                                        <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                                            Gmail Drive (opcional)
                                        </label>
                                        <input
                                            type="email"
                                            placeholder="cliente@gmail.com"
                                            value={formData.client_email}
                                            onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                                            className="w-full rounded-xl border border-white/10 bg-[#050807] px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:border-[#A3E635] focus:outline-none"
                                        />
                                    </div>
                                )}

                                <div className={formIsSoftware ? 'md:col-span-3' : 'md:col-span-7'}>
                                    <label className="mb-1.5 block font-mono text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        03 · Pago
                                    </label>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {['Pago Móvil', 'Binance', 'Zinli'].map((method) => (
                                            <button
                                                key={method}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, payment_method: method })}
                                                className={`rounded-xl border px-2 py-2.5 text-[11px] font-bold transition ${formData.payment_method === method
                                                    ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                                                    : 'border-white/10 bg-[#050807] text-slate-400 hover:text-white'
                                                    }`}
                                            >
                                                {method === 'Pago Móvil' ? 'P. Móvil' : method}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => setShowAdvanced(!showAdvanced)}
                                    className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-slate-400 hover:text-[#A3E635]"
                                >
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    {showAdvanced
                                        ? 'Ocultar ajustes manuales'
                                        : `Ajustar precio, fecha (${formData.sale_date}) o canal (${formData.channel})`}
                                </button>

                                <AnimatePresence>
                                    {showAdvanced && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-[#050807] p-4 sm:grid-cols-4">
                                                <div>
                                                    <label className="mb-1 block text-[11px] text-slate-400">Fecha</label>
                                                    <input
                                                        type="date"
                                                        value={formData.sale_date}
                                                        onChange={(e) =>
                                                            setFormData({ ...formData, sale_date: e.target.value })
                                                        }
                                                        className="w-full rounded-lg border border-white/10 bg-[#0A1513] px-2.5 py-1.5 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-[11px] text-slate-400">Precio USD</label>
                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={formData.price_usd}
                                                        onChange={(e) => {
                                                            setManualBsOverride(false);
                                                            setFormData({
                                                                ...formData,
                                                                price_usd: e.target.value,
                                                                amount_bs: Math.round(Number(e.target.value || 0) * exchangeRate)
                                                            });
                                                        }}
                                                        className="w-full rounded-lg border border-white/10 bg-[#0A1513] px-2.5 py-1.5 font-mono text-xs font-bold text-white focus:border-[#A3E635] focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-[11px] text-slate-400">Monto Bs</label>
                                                    <input
                                                        type="number"
                                                        step="1"
                                                        value={formData.amount_bs}
                                                        onChange={(e) => {
                                                            setManualBsOverride(true);
                                                            setFormData({ ...formData, amount_bs: e.target.value });
                                                        }}
                                                        className="w-full rounded-lg border border-white/10 bg-[#0A1513] px-2.5 py-1.5 font-mono text-xs font-bold text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-[11px] text-slate-400">Canal</label>
                                                    <select
                                                        value={formData.channel}
                                                        onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                                                        className="w-full rounded-lg border border-white/10 bg-[#0A1513] px-2.5 py-1.5 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                                    >
                                                        {SALES_CHANNELS.map((c) => (
                                                            <option key={c} value={c}>
                                                                {c}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            {formError && (
                                <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
                                    {formError}
                                </div>
                            )}

                            <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                                <div className="flex flex-wrap items-center gap-3 text-xs">
                                    <div>
                                        <span className="block font-mono text-[10px] uppercase text-slate-400">
                                            Total venta
                                        </span>
                                        <strong className="font-mono text-lg text-white">
                                            ${Number(formData.price_usd || 0).toFixed(2)} USD
                                        </strong>
                                        <span className="ml-2 font-mono text-xs text-[#A3E635]">
                                            ({Number(formData.amount_bs || 0).toLocaleString('es-VE')} Bs)
                                        </span>
                                    </div>
                                    <div className="h-7 w-[1px] bg-white/10" />
                                    <div>
                                        <span className="block font-mono text-[10px] uppercase text-slate-400">
                                            Tu comisión
                                        </span>
                                        <strong
                                            className={`font-mono text-sm ${formCommissionPreview > 0 ? 'text-emerald-300' : 'text-slate-400'
                                                }`}
                                        >
                                            {formCommissionPreview > 0
                                                ? `+$${formCommissionPreview.toFixed(2)} USD (15%)`
                                                : '$0.00 (Venta Dirección)'}
                                        </strong>
                                    </div>
                                    {formNeedsTech && (
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-300">
                                            <Wrench className="h-3 w-3" /> Pasa a Cola Técnica
                                        </span>
                                    )}
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A3E635] px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/20 transition hover:brightness-105"
                                >
                                    <Check className="h-4 w-4 stroke-[3]" />
                                    Guardar Venta
                                </motion.button>
                            </div>
                        </form>
                    </motion.div>
                )}

                {/* PESTAÑA 3: MI SEMANA (52 semanas 2027) */}
                {activeTab === 'semana' && (
                    <motion.div
                        key="tab-semana"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="space-y-4"
                    >
                        <div className="flex gap-2.5 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {weeksList.map((w) => {
                                const paid = Boolean(paidWeeks?.[w.id]);
                                const count = sales.filter((s) => Number(s.week_id) === w.id).length;
                                const selected = Number(selectedWeekId) === w.id;
                                return (
                                    <button
                                        key={w.id}
                                        onClick={() => setSelectedWeekId(w.id)}
                                        className={`min-w-[148px] shrink-0 rounded-2xl border p-3 text-left transition ${selected
                                            ? 'border-[#A3E635] bg-[#0A1513] shadow-lg shadow-[#A3E635]/10'
                                            : 'border-white/10 bg-[#0A1513]/50 hover:border-white/25'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-extrabold text-white">Semana {w.id}</span>
                                            <span className="rounded bg-[#083335] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                                {count}
                                            </span>
                                        </div>
                                        <p className="mt-1 font-mono text-[10px] text-slate-400">{w.shortRange}</p>
                                        <span
                                            className={`mt-2 inline-block rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${paid
                                                ? 'bg-emerald-500/20 text-emerald-300'
                                                : 'bg-[#A3E635]/15 text-[#A3E635]'
                                                }`}
                                        >
                                            {paid ? 'PAGADA' : 'POR PAGAR'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 shadow-xl">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-sm font-bold text-white">
                                        Ventas de Semana {selectedWeekId} ({filteredSales.length})
                                    </h3>
                                    {!canDelete && (
                                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#050807] px-2.5 py-0.5 text-[10px] text-slate-400">
                                            <Lock className="h-2.5 w-2.5 text-[#A3E635]" /> Solo dirección elimina
                                        </span>
                                    )}
                                </div>

                                <div className="relative w-full sm:w-56">
                                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                                    <input
                                        type="text"
                                        placeholder="Buscar cliente o producto..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-[#050807] py-1.5 pl-8 pr-3 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>
                            </div>

                            {filteredSales.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                                    Aún no hay ventas registradas en la <strong>Semana {selectedWeekId}</strong> (
                                    {activeWeekObj?.rangeText}).
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2.5 md:hidden">
                                        {filteredSales.map((s) => (
                                            <div
                                                key={s.id}
                                                className="rounded-2xl border border-white/10 bg-[#050807] p-3.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-white">{s.client_name}</p>
                                                        <span className="mt-1 inline-block rounded bg-[#083335] px-2 py-0.5 text-[11px] font-semibold text-[#A3E635]">
                                                            {s.product}
                                                        </span>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-mono text-sm font-extrabold text-white">
                                                            ${Number(s.price_usd).toFixed(2)}
                                                        </p>
                                                        <p className="font-mono text-[10px] text-slate-400">
                                                            {Number(s.amount_bs).toLocaleString('es-VE')} Bs
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="mt-2.5 flex items-center justify-between border-t border-white/5 pt-2 text-[11px]">
                                                    <span className="font-mono text-slate-400">
                                                        {s.sale_date} · {s.payment_method}
                                                    </span>
                                                    <div className="flex items-center gap-3">
                                                        <span className="font-mono font-bold text-emerald-300">
                                                            {Number(s.commission_usd) > 0
                                                                ? `+$${Number(s.commission_usd).toFixed(2)}`
                                                                : 'Dir. $0'}
                                                        </span>
                                                        {canDelete && (
                                                            <button
                                                                onClick={() => {
                                                                    if (window.confirm(`¿Eliminar venta de ${s.client_name}?`)) {
                                                                        onDeleteSale(s.id);
                                                                    }
                                                                }}
                                                                className="text-slate-500 hover:text-rose-400"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="hidden overflow-x-auto md:block">
                                        <table className="w-full text-left text-xs">
                                            <thead>
                                                <tr className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                                    <th className="pb-2.5">Fecha</th>
                                                    <th className="pb-2.5">Cliente</th>
                                                    <th className="pb-2.5">Producto</th>
                                                    <th className="pb-2.5">Pago</th>
                                                    <th className="pb-2.5">USD</th>
                                                    <th className="pb-2.5">Bs</th>
                                                    <th className="pb-2.5">Comisión</th>
                                                    <th className="pb-2.5 text-right">Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5">
                                                {filteredSales.map((s) => (
                                                    <tr key={s.id} className="hover:bg-white/[0.02]">
                                                        <td className="py-2.5 font-mono text-slate-400">{s.sale_date}</td>
                                                        <td className="py-2.5 font-semibold text-white">
                                                            {editingId === s.id ? (
                                                                <input
                                                                    value={editDraft.client_name}
                                                                    onChange={(e) =>
                                                                        setEditDraft({ ...editDraft, client_name: e.target.value })
                                                                    }
                                                                    className="rounded border border-white/20 bg-[#050807] px-2 py-1 text-xs text-white"
                                                                />
                                                            ) : (
                                                                s.client_name
                                                            )}
                                                        </td>
                                                        <td className="py-2.5">
                                                            <span className="rounded-md bg-[#083335] px-2 py-0.5 font-semibold text-[#A3E635]">
                                                                {s.product}
                                                            </span>
                                                        </td>
                                                        <td className="py-2.5 text-slate-300">
                                                            {editingId === s.id ? (
                                                                <select
                                                                    value={editDraft.payment_method}
                                                                    onChange={(e) =>
                                                                        setEditDraft({ ...editDraft, payment_method: e.target.value })
                                                                    }
                                                                    className="rounded border border-white/20 bg-[#050807] px-2 py-1 text-xs text-white"
                                                                >
                                                                    {PAYMENT_METHODS.map((m) => (
                                                                        <option key={m} value={m}>
                                                                            {m}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                s.payment_method
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 font-mono font-bold text-white">
                                                            {editingId === s.id ? (
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    value={editDraft.price_usd}
                                                                    onChange={(e) =>
                                                                        setEditDraft({ ...editDraft, price_usd: e.target.value })
                                                                    }
                                                                    className="w-16 rounded border border-white/20 bg-[#050807] px-2 py-1 font-mono text-xs text-white"
                                                                />
                                                            ) : (
                                                                `$${Number(s.price_usd).toFixed(2)}`
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 font-mono text-slate-400">
                                                            {Number(s.amount_bs).toLocaleString('es-VE')}
                                                        </td>
                                                        <td className="py-2.5 font-mono font-semibold">
                                                            {Number(s.commission_usd) > 0 ? (
                                                                <span className="text-emerald-300">
                                                                    +${Number(s.commission_usd).toFixed(2)}
                                                                </span>
                                                            ) : (
                                                                <span className="text-slate-500">$0.00</span>
                                                            )}
                                                        </td>
                                                        <td className="py-2.5 text-right">
                                                            {editingId === s.id ? (
                                                                <div className="flex justify-end gap-2">
                                                                    <button onClick={saveEdit} className="text-[#A3E635]">
                                                                        <Save className="h-4 w-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setEditingId(null)}
                                                                        className="text-slate-400"
                                                                    >
                                                                        <X className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <div className="flex justify-end gap-2">
                                                                    <button
                                                                        onClick={() => startEdit(s)}
                                                                        title="Editar"
                                                                        className="text-slate-400 hover:text-[#A3E635]"
                                                                    >
                                                                        <Edit3 className="h-3.5 w-3.5" />
                                                                    </button>
                                                                    {canDelete && (
                                                                        <button
                                                                            onClick={() => {
                                                                                if (
                                                                                    window.confirm(
                                                                                        `¿Eliminar la venta de "${s.client_name}"?`
                                                                                    )
                                                                                ) {
                                                                                    onDeleteSale(s.id);
                                                                                }
                                                                            }}
                                                                            title="Eliminar"
                                                                            className="text-slate-400 hover:text-rose-400"
                                                                        >
                                                                            <Trash2 className="h-3.5 w-3.5" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}