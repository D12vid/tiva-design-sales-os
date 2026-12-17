import React, { useState, useEffect } from 'react';
import {
    PlusCircle,
    Search,
    CheckCircle2,
    Clock,
    Calendar,
    Trash2,
    Edit3,
    Save,
    X,
    Lock,
    Calculator,
    Zap,
    Inbox,
    Check,
    XCircle,
    Mail,
    Laptop
} from 'lucide-react';
import {
    PRODUCT_CATALOG,
    PAYMENT_METHODS,
    SALES_CHANNELS,
    getDynamicWeeksCalendar,
    getCurrentWeekId,
    getWeekIdFromDate
} from '../data/seedData';

function getTodayLocalIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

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
    const currentWeekId = getCurrentWeekId();
    const weeksList = getDynamicWeeksCalendar(sales);
    const todayIso = getTodayLocalIso();

    const [selectedWeekId, setSelectedWeekId] = useState(currentWeekId);
    const [formData, setFormData] = useState({
        sale_date: todayIso >= '2026-11-02' ? todayIso : '2026-11-02',
        week_id: currentWeekId,
        client_name: '',
        product: 'Adobe',
        price_usd: 7,
        amount_bs: Math.round(7 * exchangeRate),
        payment_method: 'Pago Móvil',
        channel: 'Tienda Web'
    });
    const [manualBsOverride, setManualBsOverride] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editDraft, setEditDraft] = useState({});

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
        weeksList.find((w) => w.id === Number(selectedWeekId)) || weeksList[weeksList.length - 1];
    const isWeekPaid = Boolean(paidWeeks?.[selectedWeekId]);

    const handleSelectWeekTab = (weekObj) => {
        setSelectedWeekId(weekObj.id);
        setFormData((prev) => ({
            ...prev,
            week_id: weekObj.id,
            sale_date: weekObj.start
        }));
    };

    const handleDateChange = (newDate) => {
        const autoWeekId = getWeekIdFromDate(newDate);
        setSelectedWeekId(autoWeekId);
        setFormData((prev) => ({
            ...prev,
            sale_date: newDate,
            week_id: autoWeekId
        }));
    };

    const handleProductChange = (prodName) => {
        const found = PRODUCT_CATALOG.find((p) => p.name === prodName);
        const newPriceUsd = found ? found.defaultPrice : Number(formData.price_usd);
        const autoBs = Math.round(newPriceUsd * Number(exchangeRate || 1000));
        setManualBsOverride(false);
        setFormData((prev) => ({
            ...prev,
            product: prodName,
            price_usd: newPriceUsd,
            amount_bs: autoBs
        }));
    };

    const handlePriceUsdChange = (newUsdValue) => {
        const numUsd = Number(newUsdValue);
        setManualBsOverride(false);
        setFormData((prev) => ({
            ...prev,
            price_usd: newUsdValue,
            amount_bs: Math.round(numUsd * Number(exchangeRate || 1000))
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.client_name.trim()) {
            setError('El nombre del cliente es obligatorio.');
            return;
        }
        if (Number(formData.price_usd) <= 0 || Number(formData.amount_bs) <= 0) {
            setError('El precio en USD y el monto en Bs deben ser mayores a cero.');
            return;
        }
        setError('');
        const price = Number(formData.price_usd);
        const computedWeek = getWeekIdFromDate(formData.sale_date);

        onAddSale({
            ...formData,
            client_name: formData.client_name.trim(),
            price_usd: price,
            amount_bs: Number(formData.amount_bs),
            week_id: computedWeek,
            commission_usd: Number((price * 0.15).toFixed(2)),
            is_template_row: false
        });
        setManualBsOverride(false);
        setFormData((prev) => ({ ...prev, client_name: '' }));
    };

    const currentWeekSales = sales.filter((s) => Number(s.week_id) === Number(selectedWeekId));
    const weekCount = currentWeekSales.length;
    const bonusUnlocked = weekCount >= 15;
    const weekRevenue = currentWeekSales.reduce((acc, s) => acc + Number(s.price_usd || 0), 0);
    const weekCommission = currentWeekSales.reduce((acc, s) => acc + Number(s.commission_usd || 0), 0);
    const totalPayout = weekCommission + (bonusUnlocked ? 10 : 0);

    const filteredSales = currentWeekSales.filter(
        (s) =>
            (s.client_name || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.product || '').toLowerCase().includes(search.toLowerCase()) ||
            (s.payment_method || '').toLowerCase().includes(search.toLowerCase())
    );

    const startEdit = (sale) => {
        setEditingId(sale.id);
        setEditDraft({ ...sale });
    };

    const saveEdit = () => {
        if (!editDraft.client_name.trim() || Number(editDraft.price_usd) <= 0) return;
        const price = Number(editDraft.price_usd);
        onUpdateSale({
            ...editDraft,
            price_usd: price,
            amount_bs: Number(editDraft.amount_bs),
            commission_usd: Number((price * 0.15).toFixed(2))
        });
        setEditingId(null);
    };

    const confirmDelete = (sale) => {
        if (!canDelete) return;
        if (window.confirm(`¿Eliminar la venta de "${sale.client_name}" ($${Number(sale.price_usd).toFixed(2)} USD)?`)) {
            onDeleteSale(sale.id);
        }
    };

    return (
        <div className="space-y-6">
            {/* BANDEJA DE PEDIDOS PENDIENTES DE LA TIENDA WEB */}
            <div className="rounded-2xl border border-[#A3E635]/30 bg-[#0A1513] p-5 shadow-xl">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#A3E635]/15 text-[#A3E635]">
                            <Inbox className="h-4 w-4" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-white">
                                Pedidos Entrantes de la Tienda Web ({pendingOrders.length})
                            </h3>
                            <p className="text-[11px] text-slate-400">
                                Cuando el cliente te envíe su comprobante por WhatsApp, confirma aquí con 1 clic para registrarlo en ventas y comisiones
                            </p>
                        </div>
                    </div>
                </div>

                {pendingOrders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 bg-[#050807]/70 px-4 py-5 text-center text-xs text-slate-400">
                        No hay pedidos pendientes por confirmar en este momento.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                        {pendingOrders.map((order) => (
                            <div
                                key={order.id}
                                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#050807] p-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded bg-[#A3E635]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                            {order.order_code}
                                        </span>
                                        <span className="font-mono text-[10px] text-slate-400">
                                            {order.payment_method}
                                        </span>
                                    </div>

                                    <p className="mt-2 text-sm font-bold text-white">{order.client_name}</p>
                                    <p className="mt-0.5 text-xs font-semibold text-[#A3E635]">
                                        {order.summary_product}
                                    </p>

                                    <div className="mt-2 space-y-1 text-[11px] text-slate-400">
                                        {order.client_email && (
                                            <p className="flex items-center gap-1.5 truncate">
                                                <Mail className="h-3 w-3 shrink-0 text-[#A3E635]" />
                                                {order.client_email}
                                            </p>
                                        )}
                                        {order.os_platform && (
                                            <p className="flex items-center gap-1.5">
                                                <Laptop className="h-3 w-3 shrink-0 text-emerald-400" />
                                                Sistema / Ref: {order.os_platform}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-2.5">
                                        <span className="font-mono text-base font-extrabold text-white">
                                            ${Number(order.total_usd).toFixed(2)} USD
                                        </span>
                                        <span className="font-mono text-xs text-slate-400">
                                            {Number(order.total_bs).toLocaleString('es-VE')} Bs
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3.5 flex gap-2">
                                    <button
                                        onClick={() => onConfirmPendingOrder(order)}
                                        className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#A3E635] px-3 py-2 text-xs font-extrabold text-[#050807] transition hover:brightness-105"
                                    >
                                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                                        Confirmar Venta
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (window.confirm(`¿Descartar el pedido ${order.order_code} de ${order.client_name}?`)) {
                                                onCancelPendingOrder(order.id);
                                            }
                                        }}
                                        title="Descartar pedido"
                                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-rose-300 hover:bg-rose-500/20"
                                    >
                                        <XCircle className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Selector de Semanas Operativas */}
            <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-4 shadow-xl">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#A3E635]" />
                        <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                            Control de Semanas Operativas (Corte Lunes a Domingo)
                        </h3>
                    </div>
                    <span className="text-xs text-slate-400">
                        Semana activa: <strong className="text-[#A3E635]">{activeWeekObj.rangeText}</strong>
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                    {weeksList.map((w) => {
                        const paid = Boolean(paidWeeks?.[w.id]);
                        const count = sales.filter((s) => Number(s.week_id) === w.id).length;
                        const isSelected = Number(selectedWeekId) === w.id;
                        return (
                            <button
                                key={w.id}
                                onClick={() => handleSelectWeekTab(w)}
                                className={`flex flex-col justify-between rounded-xl border p-2.5 text-left transition ${isSelected
                                        ? 'border-[#A3E635] bg-[#A3E635]/15 shadow-lg shadow-[#A3E635]/10'
                                        : 'border-white/10 bg-[#050807] hover:border-white/25'
                                    }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-extrabold text-white">Semana {w.id}</span>
                                    <span className="rounded bg-[#083335] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#A3E635]">
                                        {count}
                                    </span>
                                </div>
                                <p className="mt-1 truncate font-mono text-[10px] text-slate-400">
                                    {w.start.slice(5)} al {w.end.slice(5)}
                                </p>
                                <div className="mt-2">
                                    {paid ? (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                            <CheckCircle2 className="h-2.5 w-2.5" />
                                            PAGADA
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-md bg-[#A3E635]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#A3E635]">
                                            <Clock className="h-2.5 w-2.5" />
                                            POR PAGAR
                                        </span>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Formulario Manual de Registro Rápido */}
                <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-5 shadow-xl lg:col-span-2">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="flex items-center gap-2 text-base font-bold text-white">
                            <PlusCircle className="h-5 w-5 text-[#A3E635]" />
                            Registrar Venta Manual — Semana {selectedWeekId}
                        </h2>
                        <span className="rounded-lg border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#A3E635]">
                            Comisión 15%: ${(Number(formData.price_usd || 0) * 0.15).toFixed(2)} USD
                        </span>
                    </div>

                    {/* Selección rápida con precios 2027 */}
                    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-[#050807] p-2.5">
                        <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#A3E635]">
                            <Zap className="h-3.5 w-3.5" /> Rápido:
                        </span>
                        {[
                            { name: 'Adobe', price: 7 },
                            { name: 'Office', price: 15 },
                            { name: 'Autodesk 2027', price: 6 },
                            { name: 'CorelDRAW', price: 5 },
                            { name: 'CapCut Pro', price: 4 },
                            { name: 'Combo Creativo Pro', price: 13 },
                            { name: 'Flyer Individual', price: 8 }
                        ].map((item) => {
                            const active = formData.product === item.name && Number(formData.price_usd) === item.price;
                            return (
                                <button
                                    key={item.name}
                                    type="button"
                                    onClick={() => handleProductChange(item.name)}
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${active
                                            ? 'border-[#A3E635] bg-[#A3E635] text-[#050807]'
                                            : 'border-white/10 bg-[#0A1513] text-slate-200 hover:border-[#A3E635]/50'
                                        }`}
                                >
                                    {item.name} (${item.price})
                                </button>
                            );
                        })}
                    </div>

                    {error && (
                        <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                            <label className="mb-1 block text-xs text-slate-400">Fecha de Venta</label>
                            <input
                                type="date"
                                value={formData.sale_date}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-slate-400">Semana Asignada</label>
                            <input
                                type="text"
                                readOnly
                                value={`Semana ${formData.week_id}`}
                                className="w-full rounded-xl border border-white/10 bg-[#050807]/60 px-3 py-2 font-mono text-xs font-semibold text-[#A3E635]"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs text-slate-400">Nombre del Cliente</label>
                            <input
                                type="text"
                                placeholder="Ej. Santiago Pietri Hidalgo"
                                value={formData.client_name}
                                onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-slate-400">Producto / Servicio</label>
                            <select
                                value={formData.product}
                                onChange={(e) => handleProductChange(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                            >
                                {PRODUCT_CATALOG.map((p) => (
                                    <option key={p.name} value={p.name}>
                                        {p.name} (${p.defaultPrice})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-slate-400">Precio (USD)</label>
                            <input
                                type="number"
                                step="0.01"
                                value={formData.price_usd}
                                onChange={(e) => handlePriceUsdChange(e.target.value)}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 font-mono text-xs font-bold text-white focus:border-[#A3E635] focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <div className="mb-1 flex items-center justify-between text-xs">
                                <span className="text-slate-400">Monto Bs (Auto)</span>
                                <span className="font-mono text-[10px] font-bold text-[#A3E635]">
                                    {Number(exchangeRate).toFixed(2)}
                                </span>
                            </div>
                            <input
                                type="number"
                                step="1"
                                value={formData.amount_bs}
                                onChange={(e) => {
                                    setManualBsOverride(true);
                                    setFormData({ ...formData, amount_bs: e.target.value });
                                }}
                                className="w-full rounded-xl border border-[#A3E635]/40 bg-[#050807] px-3 py-2 font-mono text-xs font-extrabold text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-xs text-slate-400">Método de Pago</label>
                            <select
                                value={formData.payment_method}
                                onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                            >
                                {PAYMENT_METHODS.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs text-slate-400">Canal de Adquisición</label>
                            <select
                                value={formData.channel}
                                onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                                className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                            >
                                {SALES_CHANNELS.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-end sm:col-span-2">
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-[#A3E635] px-4 py-2.5 text-xs font-extrabold text-[#050807] shadow-lg shadow-[#A3E635]/20 transition hover:brightness-105"
                            >
                                Guardar Venta (${Number(formData.price_usd).toFixed(2)} USD / {Number(formData.amount_bs).toLocaleString()} Bs)
                            </button>
                        </div>
                    </form>
                </div>

                {/* Columna Derecha: Liquidación + Calculadora */}
                <div className="flex flex-col justify-between gap-4">
                    <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-5 shadow-xl">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">Liquidación Semana {selectedWeekId}</span>
                            {isWeekPaid ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                    <CheckCircle2 className="h-3 w-3" /> PAGADA
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#A3E635]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#A3E635]">
                                    <Clock className="h-3 w-3" /> POR PAGAR
                                </span>
                            )}
                        </div>

                        <p className="mt-1 font-mono text-[11px] text-slate-400">{activeWeekObj.rangeText}</p>

                        <div className="mt-3 rounded-xl border border-white/10 bg-[#050807] p-3">
                            <span className="text-[11px] text-slate-400">Total a cobrar por el vendedor</span>
                            <div className="mt-0.5 flex items-baseline justify-between">
                                <p className="font-mono text-2xl font-extrabold text-[#A3E635]">
                                    ${totalPayout.toFixed(2)} USD
                                </p>
                                <span className="font-mono text-xs text-slate-400">
                                    ≈ {Math.round(totalPayout * exchangeRate).toLocaleString()} Bs
                                </span>
                            </div>
                            <div className="mt-2 flex justify-between border-t border-white/10 pt-2 text-[11px] text-slate-300">
                                <span>Comisión 15% (${weekRevenue.toFixed(2)}):</span>
                                <strong className="font-mono text-white">${weekCommission.toFixed(2)}</strong>
                            </div>
                            <div className="mt-1 flex justify-between text-[11px] text-slate-300">
                                <span>Bono Semanal (Meta 15):</span>
                                <strong className={`font-mono ${bonusUnlocked ? 'text-[#A3E635]' : 'text-slate-500'}`}>
                                    ${bonusUnlocked ? '10.00' : '0.00'}
                                </strong>
                            </div>
                        </div>

                        <div className="mt-3">
                            <div className="mb-1 flex justify-between text-xs">
                                <span className="text-slate-400">Meta Bono Semanal</span>
                                <span className="font-mono font-bold text-[#A3E635]">{weekCount} / 15</span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#050807]">
                                <div
                                    className="h-full rounded-full bg-[#A3E635] transition-all duration-500"
                                    style={{ width: `${Math.min(100, (weekCount / 15) * 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[#A3E635]/25 bg-[#0A1513] p-4 shadow-xl">
                        <div className="mb-2.5 flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-xs font-bold text-white">
                                <Calculator className="h-4 w-4 text-[#A3E635]" />
                                Calculadora Rápida
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-[#A3E635]">
                                1 USD = {Number(exchangeRate).toFixed(2)} Bs
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                            <div>
                                <label className="mb-1 block text-[10px] text-slate-400">USD ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={calcUsd}
                                    onChange={(e) => {
                                        const u = e.target.value;
                                        setCalcUsd(u);
                                        setCalcBs(Math.round(Number(u || 0) * exchangeRate));
                                    }}
                                    className="w-full rounded-lg border border-white/10 bg-[#050807] px-2.5 py-1.5 font-mono text-xs font-bold text-white focus:border-[#A3E635] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-[10px] text-slate-400">Bolívares (Bs)</label>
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
                                    className="w-full rounded-lg border border-white/10 bg-[#050807] px-2.5 py-1.5 font-mono text-xs font-extrabold text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabla de Ventas de la Semana */}
            <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-5 shadow-xl">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-bold text-white">
                            Ventas de la Semana {selectedWeekId} ({filteredSales.length})
                        </h3>
                        {!canDelete && (
                            <span className="flex items-center gap-1 rounded-full border border-white/10 bg-[#050807] px-2.5 py-0.5 text-[11px] text-slate-400">
                                <Lock className="h-3 w-3 text-[#A3E635]" />
                                Solo dirección elimina registros
                            </span>
                        )}
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                        <input
                            type="text"
                            placeholder="Buscar cliente..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="rounded-xl border border-white/10 bg-[#050807] pl-8 pr-3 py-1.5 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                        />
                    </div>
                </div>

                {filteredSales.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                        No hay ventas registradas todavía en la <strong>Semana {selectedWeekId}</strong>.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-white/10 text-slate-400">
                                    <th className="pb-2.5 font-medium">Fecha</th>
                                    <th className="pb-2.5 font-medium">Cliente</th>
                                    <th className="pb-2.5 font-medium">Producto</th>
                                    <th className="pb-2.5 font-medium">Canal</th>
                                    <th className="pb-2.5 font-medium">USD</th>
                                    <th className="pb-2.5 font-medium">Monto Bs</th>
                                    <th className="pb-2.5 font-medium">Pago</th>
                                    <th className="pb-2.5 font-medium">Comisión</th>
                                    <th className="pb-2.5 text-right font-medium">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredSales.map((s) => (
                                    <tr key={s.id} className="hover:bg-white/[0.02]">
                                        <td className="py-2.5 font-mono text-slate-300">{s.sale_date}</td>
                                        <td className="py-2.5 font-semibold text-white">
                                            {editingId === s.id ? (
                                                <input
                                                    value={editDraft.client_name}
                                                    onChange={(e) => setEditDraft({ ...editDraft, client_name: e.target.value })}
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
                                        <td className="py-2.5 text-slate-400">{s.channel || 'Meta Ads'}</td>
                                        <td className="py-2.5 font-mono font-bold text-[#A3E635]">
                                            ${Number(s.price_usd).toFixed(2)}
                                        </td>
                                        <td className="py-2.5 font-mono text-slate-300">
                                            {Number(s.amount_bs).toLocaleString()} Bs
                                        </td>
                                        <td className="py-2.5 text-slate-300">{s.payment_method}</td>
                                        <td className="py-2.5 font-mono font-semibold text-emerald-300">
                                            ${Number(s.commission_usd).toFixed(2)}
                                        </td>
                                        <td className="py-2.5 text-right">
                                            {editingId === s.id ? (
                                                <div className="flex justify-end gap-1.5">
                                                    <button onClick={saveEdit} className="text-[#A3E635]">
                                                        <Save className="h-4 w-4" />
                                                    </button>
                                                    <button onClick={() => setEditingId(null)} className="text-slate-400">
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
                                                            onClick={() => confirmDelete(s)}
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
                )}
            </div>
        </div>
    );
}