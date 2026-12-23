import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart3,
    Wrench,
    Wallet,
    Users,
    TrendingUp,
    CheckCircle2,
    Clock,
    Check,
    Copy,
    MessageCircle,
    Download,
    Trash2,
    Plus,
    Edit3,
    Save,
    X,
    Search,
    Award,
    RotateCcw,
    Mail,
    Sparkles,
    Receipt,
    Layers
} from 'lucide-react';
import {
    get2027WeeksList,
    getCurrent2027WeekId,
    isSoftwareCommissionable,
    needsTechnicalDelivery,
    buildDeliveryReplyText
} from '../lib/salesRules2027';
import { formatBs } from '../lib/bcvApi';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];
const FREQUENCIES = ['Mensual', 'Semanal', 'Quincenal', 'Anual', 'Único'];

function normalizeMonthlyExpense(expense) {
    const amt = Number(expense?.amount_usd || 0);
    const freq = String(expense?.frequency || 'Mensual').toLowerCase();
    if (freq.includes('semanal')) return amt * 4;
    if (freq.includes('quincenal')) return amt * 2;
    if (freq.includes('anual')) return amt / 12;
    return amt;
}

function getTechCategoryLabel(productName = '') {
    if (/office|oficina/i.test(productName)) return { label: 'Office · AnyDesk', tone: 'text-sky-300 bg-sky-500/15 border-sky-500/30' };
    if (/meta\s*ads|pauta|publicidad/i.test(productName)) return { label: 'Campaña Meta Ads', tone: 'text-purple-300 bg-purple-500/15 border-purple-500/30' };
    return { label: 'Diseño Gráfico', tone: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
}

function getCrossSellSuggestion(products = []) {
    const joined = products.join(' ').toLowerCase();
    const hasAdobe = /adobe/.test(joined);
    const hasOffice = /office|oficina/.test(joined);
    const hasAutodesk = /autodesk/.test(joined);
    const hasAgency = /flyer|pack|meta\s*ads|dise[ñn]o|reel/.test(joined);

    if (hasAdobe && !hasOffice) {
        return {
            offer: 'Microsoft Office Pro ($15)',
            message:
                '¡Hola! Gracias por confiar en Tiva Design con tu Paquete Adobe. Si también necesitas Microsoft Office Pro de por vida (con instalación remota incluida por AnyDesk), lo tenemos en $15 USD BCV. ¿Te paso info?'
        };
    }
    if (hasOffice && !hasAdobe) {
        return {
            offer: 'Paquete Adobe 2027 ($7)',
            message:
                '¡Hola! Esperamos que tu Microsoft Office esté funcionando al 100%. Te cuento que ya tenemos el Paquete Adobe Creative Cloud 2027 (pago único) en solo $7 USD BCV. Si te interesa equipar tu PC, me avisas.'
        };
    }
    if (!hasAgency && (hasAdobe || hasAutodesk || hasOffice)) {
        return {
            offer: 'Pack 4 Flyers ($28) o Meta Ads',
            message:
                '¡Hola! Gracias por ser cliente de Tiva Design. Si tienes un negocio o marca personal, ahora también diseñamos packs de flyers y configuramos campañas de Meta Ads desde $20 USD. ¡Cuando quieras impulsar tus redes, aquí estamos!'
        };
    }
    return {
        offer: 'Combo Creativo / Meta Ads 2027',
        message:
            '¡Hola! Gracias por formar parte de los clientes de Tiva Design. Ya activamos nuestro catálogo 2027 con combos de ahorro y planes de Meta Ads. Cualquier herramienta o diseño que necesites, estamos a la orden.'
    };
}

export default function ExecutiveView({
    sales = [],
    expenses = [],
    funnel = { exchange_rate: 1000 },
    paidWeeks = {},
    onToggleWeekPaid = () => { },
    onUpdateSale = () => { },
    onDeleteSale = () => { },
    onAddExpense = () => { },
    onUpdateExpense = () => { },
    onDeleteExpense = () => { }
}) {
    const exchangeRate = Number(funnel?.exchange_rate || 1000);
    const weeksList = get2027WeeksList(sales);
    const currentWeekId = getCurrent2027WeekId();

    const [activeTab, setActiveTab] = useState('resumen');
    const [periodFilter, setPeriodFilter] = useState('all'); // 'all' | 'month' | 'week'
    const [selectedWeekId, setSelectedWeekId] = useState(currentWeekId);
    const [techFilter, setTechFilter] = useState('pending'); // 'pending' | 'done'
    const [crmSearch, setCrmSearch] = useState('');
    const [copiedKey, setCopiedKey] = useState('');

    // Formulario de gastos fijos
    const [newExpense, setNewExpense] = useState({
        concept: '',
        frequency: 'Mensual',
        amount_usd: '',
        notes: ''
    });
    const [editingExpId, setEditingExpId] = useState(null);
    const [editExpDraft, setEditExpDraft] = useState({});

    const handleCopy = (key, text) => {
        if (!text) return;
        navigator.clipboard?.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(''), 1800);
    };

    // Ventas filtradas para el Módulo 1 (Resumen)
    const summarySales = useMemo(() => {
        if (periodFilter === 'week') {
            return sales.filter((s) => Number(s.week_id) === Number(selectedWeekId));
        }
        if (periodFilter === 'month') {
            const now = new Date();
            const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
            return sales.filter((s) => String(s.sale_date || '').startsWith(prefix));
        }
        return sales;
    }, [sales, periodFilter, selectedWeekId]);

    // Cálculos principales de Resumen & Meta 70/30
    const metrics = useMemo(() => {
        let totalUsd = 0;
        let softwareUsd = 0;
        let agencyUsd = 0;
        let softwareCount = 0;
        let agencyCount = 0;
        let baseCommissions = 0;

        const softwareByWeek = {};
        const treasuryMap = {};
        const productMap = {};

        summarySales.forEach((s) => {
            const price = Number(s.price_usd || 0);
            const bs = Number(s.amount_bs || 0);
            const comm = Number(s.commission_usd || 0);
            const isSw = isSoftwareCommissionable(s.product);

            totalUsd += price;
            baseCommissions += comm;

            if (isSw) {
                softwareUsd += price;
                softwareCount += 1;
                const wid = Number(s.week_id || 1);
                softwareByWeek[wid] = (softwareByWeek[wid] || 0) + 1;
            } else {
                agencyUsd += price;
                agencyCount += 1;
            }

            const pm = s.payment_method || 'Otro';
            if (!treasuryMap[pm]) {
                treasuryMap[pm] = { method: pm, usd: 0, bs: 0, count: 0 };
            }
            treasuryMap[pm].usd += price;
            treasuryMap[pm].bs += bs;
            treasuryMap[pm].count += 1;

            const prodName = s.product || 'Sin especificar';
            if (!productMap[prodName]) {
                productMap[prodName] = { name: prodName, usd: 0, count: 0, isSw };
            }
            productMap[prodName].usd += price;
            productMap[prodName].count += 1;
        });

        const bonusesUsd = Object.values(softwareByWeek).reduce(
            (acc, count) => acc + (count >= 15 ? 10 : 0),
            0
        );

        const monthlyExpensesUsd = expenses.reduce(
            (acc, exp) => acc + normalizeMonthlyExpense(exp),
            0
        );

        const periodExpensesUsd =
            periodFilter === 'week' ? monthlyExpensesUsd / 4 : monthlyExpensesUsd;

        const totalPayrollUsd = baseCommissions + bonusesUsd;
        const netProfitUsd = totalUsd - totalPayrollUsd - periodExpensesUsd;
        const avgTicketUsd = summarySales.length > 0 ? totalUsd / summarySales.length : 0;
        const marginPct = totalUsd > 0 ? (netProfitUsd / totalUsd) * 100 : 0;

        const softwarePct = totalUsd > 0 ? Math.round((softwareUsd / totalUsd) * 100) : 0;
        const agencyPct = totalUsd > 0 ? 100 - softwarePct : 0;

        const treasuryList = Object.values(treasuryMap).sort((a, b) => b.usd - a.usd);
        const topProducts = Object.values(productMap)
            .sort((a, b) => b.usd - a.usd)
            .slice(0, 6);

        return {
            totalUsd,
            softwareUsd,
            agencyUsd,
            softwareCount,
            agencyCount,
            softwarePct,
            agencyPct,
            baseCommissions,
            bonusesUsd,
            totalPayrollUsd,
            monthlyExpensesUsd,
            periodExpensesUsd,
            netProfitUsd,
            avgTicketUsd,
            marginPct,
            treasuryList,
            topProducts
        };
    }, [summarySales, expenses, periodFilter]);

    // Módulo 2: Cola de Entregas Técnicas (Office AnyDesk, Diseño, Meta Ads)
    const techQueue = useMemo(() => {
        const allTech = sales.filter((s) => needsTechnicalDelivery(s.product));
        const pending = allTech.filter((s) => s.delivery_status !== 'done');
        const done = allTech.filter((s) => s.delivery_status === 'done');
        return { allTech, pending, done };
    }, [sales]);

    const handleToggleDelivery = (sale) => {
        const nextStatus = sale.delivery_status === 'done' ? 'pending' : 'done';
        onUpdateSale({ ...sale, delivery_status: nextStatus });
    };

    // Módulo 3: Nómina de la semana seleccionada
    const selectedWeekObj =
        weeksList.find((w) => w.id === Number(selectedWeekId)) || weeksList[0];
    const weekSales = useMemo(
        () => sales.filter((s) => Number(s.week_id) === Number(selectedWeekId)),
        [sales, selectedWeekId]
    );
    const weekSoftwareSales = weekSales.filter((s) => isSoftwareCommissionable(s.product));
    const weekAgencySales = weekSales.filter((s) => !isSoftwareCommissionable(s.product));
    const weekRevenueUsd = weekSales.reduce((acc, s) => acc + Number(s.price_usd || 0), 0);
    const weekBaseCommUsd = weekSales.reduce((acc, s) => acc + Number(s.commission_usd || 0), 0);
    const weekBonusUnlocked = weekSoftwareSales.length >= 15;
    const weekTotalPayoutUsd = weekBaseCommUsd + (weekBonusUnlocked ? 10 : 0);
    const isSelectedWeekPaid = Boolean(paidWeeks?.[selectedWeekId]);

    const buildPayrollWhatsAppText = () => {
        const totalBs = formatBs(weekTotalPayoutUsd, exchangeRate);
        return (
            `📊 *Liquidación Tiva Design — Semana ${selectedWeekId}*\n` +
            `📅 Período: ${selectedWeekObj?.rangeText}\n\n` +
            `• Ventas de Software (15%): *${weekSoftwareSales.length}*\n` +
            `• Comisión acumulada: *$${weekBaseCommUsd.toFixed(2)} USD*\n` +
            `• Bono semanal (meta 15): *${weekBonusUnlocked ? '$10.00 USD ✅' : '$0.00 USD'}*\n\n` +
            `💵 *Total a pagar:* $${weekTotalPayoutUsd.toFixed(2)} USD\n` +
            `🇻🇪 *Equivalente BCV (${exchangeRate.toFixed(2)}):* ${totalBs} Bs\n\n` +
            `¡Excelente trabajo esta semana! 🚀`
        );
    };

    const handleExportCsv = () => {
        const headers = [
            'Fecha',
            'Semana',
            'Cliente',
            'Correo',
            'Producto',
            'Linea',
            'USD',
            'Bs',
            'Metodo_Pago',
            'Canal',
            'Comision_USD',
            'Estado_Entrega'
        ];
        const rows = sales.map((s) => [
            s.sale_date || '',
            s.week_id || '',
            `"${String(s.client_name || '').replace(/"/g, '""')}"`,
            s.client_email || '',
            `"${String(s.product || '').replace(/"/g, '""')}"`,
            isSoftwareCommissionable(s.product) ? 'Software' : 'Diseño/Ads',
            Number(s.price_usd || 0).toFixed(2),
            Number(s.amount_bs || 0),
            s.payment_method || '',
            s.channel || '',
            Number(s.commission_usd || 0).toFixed(2),
            s.delivery_status || 'done'
        ]);
        const csvContent =
            '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Tiva_Design_Ventas_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    // Módulo 4: Mini-CRM agrupado por cliente único
    const crmClients = useMemo(() => {
        const map = {};
        sales.forEach((s) => {
            const rawName = String(s.client_name || 'Cliente sin nombre').trim();
            const key = rawName.toLowerCase();
            if (!map[key]) {
                map[key] = {
                    name: rawName,
                    email: s.client_email || '',
                    totalUsd: 0,
                    orders: 0,
                    lastDate: s.sale_date || '',
                    products: []
                };
            }
            map[key].totalUsd += Number(s.price_usd || 0);
            map[key].orders += 1;
            if (!map[key].email && s.client_email) map[key].email = s.client_email;
            if (s.sale_date && s.sale_date > map[key].lastDate) map[key].lastDate = s.sale_date;
            if (s.product && !map[key].products.includes(s.product)) {
                map[key].products.push(s.product);
            }
        });

        return Object.values(map)
            .filter(
                (c) =>
                    c.name.toLowerCase().includes(crmSearch.toLowerCase()) ||
                    c.email.toLowerCase().includes(crmSearch.toLowerCase()) ||
                    c.products.some((p) => p.toLowerCase().includes(crmSearch.toLowerCase()))
            )
            .sort((a, b) => b.totalUsd - a.totalUsd);
    }, [sales, crmSearch]);

    // Handlers de Gastos Fijos
    const handleCreateExpense = (e) => {
        e.preventDefault();
        if (!newExpense.concept.trim() || Number(newExpense.amount_usd) <= 0) return;
        onAddExpense({
            concept: newExpense.concept.trim(),
            frequency: newExpense.frequency,
            amount_usd: Number(newExpense.amount_usd),
            notes: newExpense.notes.trim()
        });
        setNewExpense({ concept: '', frequency: 'Mensual', amount_usd: '', notes: '' });
    };

    const handleSaveExpenseEdit = () => {
        if (!editExpDraft.concept?.trim() || Number(editExpDraft.amount_usd) <= 0) return;
        onUpdateExpense({
            ...editExpDraft,
            concept: editExpDraft.concept.trim(),
            amount_usd: Number(editExpDraft.amount_usd)
        });
        setEditingExpId(null);
    };

    return (
        <div className="space-y-5">
            {/* CABECERA EJECUTIVA + NAVEGACIÓN 4 MÓDULOS */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#A3E635]/20 bg-[#0A1513] p-5 shadow-xl lg:flex-row lg:items-center">
                <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#A3E635]">
                        DIRECCIÓN GENERAL · TIVA DESIGN 2027
                    </span>
                    <h1 className="mt-1 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                        Centro de Mando Ejecutivo
                    </h1>
                </div>

                <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#050807] p-1.5 sm:flex sm:flex-wrap">
                    {[
                        { id: 'resumen', label: 'Resumen', icon: BarChart3, badge: null },
                        { id: 'cola', label: 'Cola Técnica', icon: Wrench, badge: techQueue.pending.length },
                        { id: 'nomina', label: 'Nómina', icon: Wallet, badge: null },
                        { id: 'crm', label: 'CRM & Gastos', icon: Users, badge: null }
                    ].map((tab) => {
                        const Icon = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${active ? 'text-[#050807]' : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                {active && (
                                    <motion.span
                                        layoutId="execActiveTab"
                                        transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                                        className="absolute inset-0 rounded-xl bg-[#A3E635]"
                                    />
                                )}
                                <span className="relative z-10 flex items-center gap-1.5">
                                    <Icon className="h-3.5 w-3.5" />
                                    <span>{tab.label}</span>
                                    {tab.badge > 0 && (
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-extrabold ${active ? 'bg-[#050807] text-[#A3E635]' : 'bg-amber-400 text-[#050807]'
                                                }`}
                                        >
                                            {tab.badge}
                                        </span>
                                    )}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* CONTENIDO DE LOS 4 MÓDULOS */}
            <AnimatePresence mode="wait">
                {/* ============================================================
            MÓDULO 1: RESUMEN + META 70/30 + TESORERÍA
           ============================================================ */}
                {activeTab === 'resumen' && (
                    <motion.div
                        key="exec-resumen"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="space-y-5"
                    >
                        {/* Filtro de período + Exportar CSV */}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-2">
                                {[
                                    { id: 'all', label: `Todo (${sales.length})` },
                                    { id: 'month', label: 'Mes actual' },
                                    { id: 'week', label: `Semana ${selectedWeekId}` }
                                ].map((opt) => (
                                    <button
                                        key={opt.id}
                                        onClick={() => setPeriodFilter(opt.id)}
                                        className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${periodFilter === opt.id
                                                ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                                                : 'border-white/10 bg-[#0A1513] text-slate-400 hover:text-white'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}

                                {periodFilter === 'week' && (
                                    <select
                                        value={selectedWeekId}
                                        onChange={(e) => setSelectedWeekId(Number(e.target.value))}
                                        className="rounded-xl border border-white/10 bg-[#0A1513] px-3 py-1.5 font-mono text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                    >
                                        {weeksList.map((w) => (
                                            <option key={w.id} value={w.id}>
                                                Semana {w.id} ({w.shortRange})
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <button
                                onClick={handleExportCsv}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0A1513] px-3.5 py-1.5 text-xs font-bold text-slate-200 transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                            >
                                <Download className="h-3.5 w-3.5 text-[#A3E635]" />
                                Respaldar CSV
                            </button>
                        </div>

                        {/* 4 KPIs Principales */}
                        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                            <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-4 sm:p-5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                    Facturación Bruta
                                </span>
                                <p className="mt-2 font-mono text-2xl font-extrabold text-white sm:text-3xl">
                                    ${metrics.totalUsd.toFixed(2)}
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-[#A3E635]">
                                    {summarySales.length} ventas · Ticket ${metrics.avgTicketUsd.toFixed(2)}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-4 sm:p-5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                    Comisiones & Bonos
                                </span>
                                <p className="mt-2 font-mono text-2xl font-extrabold text-amber-300 sm:text-3xl">
                                    ${metrics.totalPayrollUsd.toFixed(2)}
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-slate-400">
                                    15% Sw: ${metrics.baseCommissions.toFixed(2)} · Bonos: ${metrics.bonusesUsd}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-[#0A1513] p-4 sm:p-5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                    Gastos Fijos ({periodFilter === 'week' ? 'Sem.' : 'Mes'})
                                </span>
                                <p className="mt-2 font-mono text-2xl font-extrabold text-rose-300 sm:text-3xl">
                                    ${metrics.periodExpensesUsd.toFixed(2)}
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-slate-400">
                                    {expenses.length} conceptos activos
                                </p>
                            </div>

                            <div className="rounded-2xl border border-[#A3E635]/35 bg-[#083335]/40 p-4 sm:p-5">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#A3E635]">
                                    Ganancia Neta Real
                                </span>
                                <p
                                    className={`mt-2 font-mono text-2xl font-extrabold sm:text-3xl ${metrics.netProfitUsd >= 0 ? 'text-[#A3E635]' : 'text-rose-400'
                                        }`}
                                >
                                    ${metrics.netProfitUsd.toFixed(2)}
                                </p>
                                <p className="mt-1 font-mono text-[11px] text-slate-300">
                                    Margen neto: {metrics.marginPct.toFixed(1)}%
                                </p>
                            </div>
                        </div>

                        {/* Medidor Estratégico 70/30 + Tesorería por Método de Pago */}
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                            {/* Medidor 70/30 */}
                            <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 lg:col-span-6">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                                            OBJETIVO ESTRATÉGICO 2027
                                        </span>
                                        <h3 className="mt-0.5 text-base font-bold text-white">
                                            Balance de Ingresos (Meta 70% Software / 30% Agencia)
                                        </h3>
                                    </div>
                                    <TrendingUp className="h-5 w-5 text-[#A3E635]" />
                                </div>

                                <div className="mt-5">
                                    <div className="mb-2 flex justify-between font-mono text-xs font-bold">
                                        <span className="text-[#A3E635]">Software {metrics.softwarePct}%</span>
                                        <span className="text-sky-300">Diseño & Ads {metrics.agencyPct}%</span>
                                    </div>
                                    <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#050807] p-0.5">
                                        <div
                                            className="h-full rounded-l-full bg-[#A3E635] transition-all duration-500"
                                            style={{ width: `${metrics.softwarePct}%` }}
                                        />
                                        <div
                                            className="h-full rounded-r-full bg-sky-400 transition-all duration-500"
                                            style={{ width: `${metrics.agencyPct}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl border border-white/10 bg-[#050807] p-3.5">
                                        <span className="font-mono text-[10px] uppercase text-slate-400">
                                            Software & Combos
                                        </span>
                                        <p className="mt-1 font-mono text-lg font-extrabold text-white">
                                            ${metrics.softwareUsd.toFixed(2)}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            {metrics.softwareCount} ventas (comisiona 15%)
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-[#050807] p-3.5">
                                        <span className="font-mono text-[10px] uppercase text-slate-400">
                                            Diseño & Meta Ads
                                        </span>
                                        <p className="mt-1 font-mono text-lg font-extrabold text-sky-300">
                                            ${metrics.agencyUsd.toFixed(2)}
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            {metrics.agencyCount} ventas (100% dirección)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Tesorería por Cuenta */}
                            <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 lg:col-span-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                                            CONCILIACIÓN DE CAJA
                                        </span>
                                        <h3 className="mt-0.5 text-base font-bold text-white">
                                            Tesorería por Método de Pago
                                        </h3>
                                    </div>
                                    <Wallet className="h-5 w-5 text-[#A3E635]" />
                                </div>

                                {metrics.treasuryList.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                                        Sin movimientos registrados en este período.
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {metrics.treasuryList.map((item) => {
                                            const pct =
                                                metrics.totalUsd > 0 ? Math.round((item.usd / metrics.totalUsd) * 100) : 0;
                                            const showBs = /m[oó]vil|transferencia/i.test(item.method);
                                            return (
                                                <div
                                                    key={item.method}
                                                    className="rounded-2xl border border-white/10 bg-[#050807] p-3.5"
                                                >
                                                    <div className="flex items-center justify-between gap-2 text-xs">
                                                        <span className="font-bold text-white">
                                                            {item.method}{' '}
                                                            <span className="font-mono text-[10px] font-normal text-slate-400">
                                                                ({item.count})
                                                            </span>
                                                        </span>
                                                        <div className="text-right">
                                                            <strong className="font-mono text-sm text-[#A3E635]">
                                                                ${item.usd.toFixed(2)} USD
                                                            </strong>
                                                            {showBs && item.bs > 0 && (
                                                                <span className="ml-2 font-mono text-[11px] text-slate-400">
                                                                    ({Math.round(item.bs).toLocaleString('es-VE')} Bs)
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                                                        <div
                                                            className="h-full rounded-full bg-[#A3E635]"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Top Productos del Período */}
                        <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        RENDIMIENTO DEL CATÁLOGO
                                    </span>
                                    <h3 className="mt-0.5 text-base font-bold text-white">
                                        Productos y Servicios más Rentables
                                    </h3>
                                </div>
                                <Layers className="h-5 w-5 text-[#A3E635]" />
                            </div>

                            {metrics.topProducts.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                                    Aún no hay ventas para mostrar en el ranking.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {metrics.topProducts.map((prod, idx) => (
                                        <div
                                            key={prod.name}
                                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#050807] p-3.5"
                                        >
                                            <div className="min-w-0 pr-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] font-bold text-[#A3E635]">
                                                        0{idx + 1}
                                                    </span>
                                                    <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-400">
                                                        {prod.isSw ? 'Software' : 'Agencia'}
                                                    </span>
                                                </div>
                                                <p className="mt-1 truncate text-xs font-bold text-white">{prod.name}</p>
                                                <p className="font-mono text-[10px] text-slate-400">
                                                    {prod.count} {prod.count === 1 ? 'venta' : 'ventas'}
                                                </p>
                                            </div>
                                            <span className="shrink-0 font-mono text-base font-extrabold text-[#A3E635]">
                                                ${prod.usd.toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ============================================================
            MÓDULO 2: COLA DE ENTREGAS TÉCNICAS (OFFICE / DISEÑO / ADS)
           ============================================================ */}
                {activeTab === 'cola' && (
                    <motion.div
                        key="exec-cola"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="space-y-4"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-white">
                                    Entregas Técnicas Asignadas a Dirección
                                </h2>
                                <p className="text-xs text-slate-400">
                                    Instalaciones remotas de Microsoft Office (AnyDesk), piezas de Diseño Gráfico y
                                    configuración de campañas Meta Ads.
                                </p>
                            </div>

                            <div className="flex gap-1.5 rounded-xl border border-white/10 bg-[#0A1513] p-1">
                                <button
                                    onClick={() => setTechFilter('pending')}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${techFilter === 'pending'
                                            ? 'bg-[#A3E635] text-[#050807]'
                                            : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    Pendientes ({techQueue.pending.length})
                                </button>
                                <button
                                    onClick={() => setTechFilter('done')}
                                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${techFilter === 'done'
                                            ? 'bg-[#A3E635] text-[#050807]'
                                            : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    Entregadas ({techQueue.done.length})
                                </button>
                            </div>
                        </div>

                        {(techFilter === 'pending' ? techQueue.pending : techQueue.done).length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-[#0A1513]/60 px-6 py-14 text-center">
                                <CheckCircle2 className="h-10 w-10 text-[#A3E635]" />
                                <p className="mt-3 text-sm font-bold text-white">
                                    {techFilter === 'pending'
                                        ? '¡Todo al día! No tienes entregas técnicas pendientes'
                                        : 'Aún no hay entregas técnicas marcadas como completadas'}
                                </p>
                                <p className="mt-1 max-w-md text-xs text-slate-400">
                                    Cada vez que se confirme una venta de Office, Flyers o Meta Ads, aparecerá
                                    automáticamente aquí para que la ejecutes y la taches con 1 clic.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {(techFilter === 'pending' ? techQueue.pending : techQueue.done).map((sale) => {
                                    const badge = getTechCategoryLabel(sale.product);
                                    const isDone = sale.delivery_status === 'done';
                                    return (
                                        <div
                                            key={sale.id}
                                            className={`flex flex-col justify-between rounded-2xl border p-5 transition ${isDone
                                                    ? 'border-white/10 bg-[#0A1513]/60'
                                                    : 'border-[#A3E635]/30 bg-[#0A1513] shadow-lg'
                                                }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className={`rounded-lg border px-2 py-0.5 font-mono text-[10px] font-bold ${badge.tone}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                    <span className="font-mono text-[10px] text-slate-400">
                                                        {sale.sale_date}
                                                    </span>
                                                </div>

                                                <p className="mt-3 text-base font-extrabold text-white">
                                                    {sale.client_name}
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-[#A3E635]">
                                                    {sale.product}
                                                </p>

                                                <div className="mt-3 flex items-center justify-between rounded-xl border border-white/5 bg-[#050807] px-3 py-2 text-xs">
                                                    <span className="text-slate-400">{sale.payment_method}</span>
                                                    <strong className="font-mono text-white">
                                                        ${Number(sale.price_usd).toFixed(2)} USD
                                                    </strong>
                                                </div>

                                                {sale.client_email && (
                                                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                                                        <span className="flex items-center gap-1.5 truncate">
                                                            <Mail className="h-3 w-3 shrink-0 text-[#A3E635]" />
                                                            <span className="truncate">{sale.client_email}</span>
                                                        </span>
                                                        <button
                                                            onClick={() => handleCopy(`tech-em-${sale.id}`, sale.client_email)}
                                                            className="ml-2 font-mono text-[10px] font-bold text-[#A3E635]"
                                                        >
                                                            {copiedKey === `tech-em-${sale.id}` ? 'OK' : 'Copiar'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    onClick={() => handleToggleDelivery(sale)}
                                                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-extrabold transition ${isDone
                                                            ? 'border border-white/15 bg-white/5 text-slate-300 hover:text-white'
                                                            : 'bg-[#A3E635] text-[#050807] hover:brightness-105'
                                                        }`}
                                                >
                                                    {isDone ? (
                                                        <>
                                                            <RotateCcw className="h-3.5 w-3.5" /> Reabrir
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Check className="h-4 w-4 stroke-[3]" /> Marcar Entregado
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        handleCopy(
                                                            `tech-msg-${sale.id}`,
                                                            buildDeliveryReplyText(sale.client_name, sale.product)
                                                        )
                                                    }
                                                    title="Copiar mensaje de coordinación WhatsApp"
                                                    className="rounded-xl border border-white/15 bg-[#050807] px-3 py-2 text-xs font-bold text-[#A3E635] hover:border-[#A3E635]/50"
                                                >
                                                    {copiedKey === `tech-msg-${sale.id}` ? (
                                                        <Check className="h-4 w-4" />
                                                    ) : (
                                                        <Copy className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* ============================================================
            MÓDULO 3: NÓMINA SEMANAL Y LIQUIDACIÓN EN 1 CLIC
           ============================================================ */}
                {activeTab === 'nomina' && (
                    <motion.div
                        key="exec-nomina"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="space-y-5"
                    >
                        {/* Selector horizontal de semanas 2027 */}
                        <div className="flex gap-2.5 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                            {weeksList.map((w) => {
                                const wSales = sales.filter((s) => Number(s.week_id) === w.id);
                                const wSwCount = wSales.filter((s) => isSoftwareCommissionable(s.product)).length;
                                const paid = Boolean(paidWeeks?.[w.id]);
                                const selected = Number(selectedWeekId) === w.id;
                                return (
                                    <button
                                        key={w.id}
                                        onClick={() => setSelectedWeekId(w.id)}
                                        className={`min-w-[160px] shrink-0 rounded-2xl border p-3.5 text-left transition ${selected
                                                ? 'border-[#A3E635] bg-[#0A1513] shadow-lg shadow-[#A3E635]/10'
                                                : 'border-white/10 bg-[#0A1513]/50 hover:border-white/25'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-extrabold text-white">Semana {w.id}</span>
                                            <span className="rounded bg-[#083335] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                                {wSwCount}/15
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

                        {/* Tarjeta de Liquidación */}
                        <div className="rounded-3xl border border-[#A3E635]/25 bg-[#0A1513] p-5 sm:p-6">
                            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold uppercase text-[#A3E635]">
                                            LIQUIDACIÓN SEMANA {selectedWeekId} · {selectedWeekObj?.rangeText}
                                        </span>
                                        {isSelectedWeekPaid ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                                                <CheckCircle2 className="h-3 w-3" /> PAGADA
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                                                <Clock className="h-3 w-3" /> PENDIENTE DE PAGO
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-3 flex flex-wrap items-baseline gap-3">
                                        <p className="font-mono text-3xl font-extrabold text-white">
                                            ${weekTotalPayoutUsd.toFixed(2)} USD
                                        </p>
                                        <span className="font-mono text-sm font-bold text-[#A3E635]">
                                            ≈ {formatBs(weekTotalPayoutUsd, exchangeRate)} Bs (BCV)
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-slate-300">
                                        <span>
                                            Ventas Software: <strong className="text-white">{weekSoftwareSales.length}</strong>
                                        </span>
                                        <span>
                                            Ventas Dirección (0%):{' '}
                                            <strong className="text-sky-300">{weekAgencySales.length}</strong>
                                        </span>
                                        <span>
                                            Comisión 15%: <strong className="text-white">${weekBaseCommUsd.toFixed(2)}</strong>
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Award className="h-3.5 w-3.5 text-[#A3E635]" />
                                            Bono: <strong className="text-[#A3E635]">${weekBonusUnlocked ? '10.00' : '0.00'}</strong>
                                        </span>
                                        <span>
                                            Bruto semana: <strong className="text-white">${weekRevenueUsd.toFixed(2)}</strong>
                                        </span>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => handleCopy('payroll-wa', buildPayrollWhatsAppText())}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#050807] px-4 py-2.5 text-xs font-bold text-white hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                                    >
                                        {copiedKey === 'payroll-wa' ? (
                                            <>
                                                <Check className="h-4 w-4 text-[#A3E635]" /> Resumen copiado
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="h-4 w-4 text-[#A3E635]" /> Copiar resumen
                                            </>
                                        )}
                                    </button>

                                    <a
                                        href={`https://wa.me/?text=${encodeURIComponent(buildPayrollWhatsAppText())}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#A3E635]/40 bg-[#A3E635]/15 px-4 py-2.5 text-xs font-bold text-[#A3E635] hover:bg-[#A3E635]/25"
                                    >
                                        <MessageCircle className="h-4 w-4" />
                                        Enviar WhatsApp
                                    </a>

                                    <button
                                        onClick={() => onToggleWeekPaid(selectedWeekId)}
                                        className={`rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${isSelectedWeekPaid
                                                ? 'border border-white/15 bg-white/5 text-slate-300 hover:text-white'
                                                : 'bg-[#A3E635] text-[#050807] hover:brightness-105'
                                            }`}
                                    >
                                        {isSelectedWeekPaid ? 'Marcar Por Pagar' : 'Marcar Pagada'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Auditoría de ventas de la semana seleccionada */}
                        <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5">
                            <h3 className="mb-4 text-sm font-bold text-white">
                                Detalle de Ventas — Semana {selectedWeekId} ({weekSales.length})
                            </h3>
                            {weekSales.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                                    No hay ventas registradas en esta semana.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b border-white/10 font-mono text-[10px] uppercase text-slate-400">
                                                <th className="pb-2.5">Fecha</th>
                                                <th className="pb-2.5">Cliente</th>
                                                <th className="pb-2.5">Producto</th>
                                                <th className="pb-2.5">Pago</th>
                                                <th className="pb-2.5">USD</th>
                                                <th className="pb-2.5">Comisión</th>
                                                <th className="pb-2.5 text-right">Eliminar</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-white/5">
                                            {weekSales.map((s) => (
                                                <tr key={s.id} className="hover:bg-white/[0.02]">
                                                    <td className="py-2.5 font-mono text-slate-400">{s.sale_date}</td>
                                                    <td className="py-2.5 font-semibold text-white">{s.client_name}</td>
                                                    <td className="py-2.5">
                                                        <span className="rounded bg-[#083335] px-2 py-0.5 font-semibold text-[#A3E635]">
                                                            {s.product}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 text-slate-300">{s.payment_method}</td>
                                                    <td className="py-2.5 font-mono font-bold text-white">
                                                        ${Number(s.price_usd).toFixed(2)}
                                                    </td>
                                                    <td className="py-2.5 font-mono">
                                                        {Number(s.commission_usd) > 0 ? (
                                                            <span className="font-bold text-emerald-300">
                                                                +${Number(s.commission_usd).toFixed(2)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-slate-500">$0.00</span>
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 text-right">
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
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ============================================================
            MÓDULO 4: MINI-CRM (CARTERA 2027) & GASTOS FIJOS
           ============================================================ */}
                {activeTab === 'crm' && (
                    <motion.div
                        key="exec-crm"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: SMOOTH_EASE }}
                        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
                    >
                        {/* Izquierda: Mini-CRM Cartera de Clientes */}
                        <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 lg:col-span-7">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        CARTERA DE CLIENTES ({crmClients.length})
                                    </span>
                                    <h3 className="mt-0.5 text-base font-bold text-white">
                                        Mini-CRM & Venta Cruzada
                                    </h3>
                                </div>

                                <div className="relative w-full sm:w-56">
                                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                                    <input
                                        type="text"
                                        placeholder="Buscar cliente o software..."
                                        value={crmSearch}
                                        onChange={(e) => setCrmSearch(e.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-[#050807] py-1.5 pl-8 pr-3 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>
                            </div>

                            {crmClients.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-8 text-center text-xs text-slate-400">
                                    Tus clientes únicos aparecerán aquí automáticamente con cada venta confirmada.
                                </div>
                            ) : (
                                <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                                    {crmClients.map((client) => {
                                        const suggestion = getCrossSellSuggestion(client.products);
                                        return (
                                            <div
                                                key={client.name}
                                                className="rounded-2xl border border-white/10 bg-[#050807] p-4"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-sm font-bold text-white">{client.name}</p>
                                                        {client.email && (
                                                            <p className="font-mono text-[10px] text-slate-400">{client.email}</p>
                                                        )}
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-mono text-sm font-extrabold text-[#A3E635]">
                                                            ${client.totalUsd.toFixed(2)} USD
                                                        </p>
                                                        <p className="font-mono text-[10px] text-slate-400">
                                                            {client.orders} {client.orders === 1 ? 'compra' : 'compras'} ·{' '}
                                                            {client.lastDate}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="mt-2.5 flex flex-wrap gap-1.5">
                                                    {client.products.map((p) => (
                                                        <span
                                                            key={p}
                                                            className="rounded-md bg-[#083335] px-2 py-0.5 text-[10px] font-semibold text-[#A3E635]"
                                                        >
                                                            {p}
                                                        </span>
                                                    ))}
                                                </div>

                                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2.5">
                                                    <span className="flex items-center gap-1.5 text-[11px] text-slate-300">
                                                        <Sparkles className="h-3.5 w-3.5 text-[#A3E635]" />
                                                        Ofrecer: <strong className="text-white">{suggestion.offer}</strong>
                                                    </span>
                                                    <button
                                                        onClick={() => handleCopy(`crm-${client.name}`, suggestion.message)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1 text-[10px] font-bold text-[#A3E635] hover:bg-[#A3E635]/20"
                                                    >
                                                        {copiedKey === `crm-${client.name}` ? (
                                                            <>
                                                                <Check className="h-3 w-3" /> Mensaje copiado
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3 w-3" /> Copiar pitch
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Derecha: Gestor de Gastos Fijos */}
                        <div className="rounded-3xl border border-white/10 bg-[#0A1513] p-5 lg:col-span-5">
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
                                        ESTRUCTURA DE COSTOS
                                    </span>
                                    <h3 className="mt-0.5 text-base font-bold text-white">Gastos Fijos</h3>
                                </div>
                                <div className="text-right">
                                    <span className="block font-mono text-[10px] text-slate-400">Carga mensual</span>
                                    <strong className="font-mono text-sm font-extrabold text-rose-300">
                                        ${metrics.monthlyExpensesUsd.toFixed(2)}/mes
                                    </strong>
                                </div>
                            </div>

                            {/* Formulario agregar gasto */}
                            <form
                                onSubmit={handleCreateExpense}
                                className="mb-4 space-y-2.5 rounded-2xl border border-white/10 bg-[#050807] p-3.5"
                            >
                                <input
                                    type="text"
                                    required
                                    placeholder="Concepto (ej. Pauta Meta Ads, Google Drive...)"
                                    value={newExpense.concept}
                                    onChange={(e) => setNewExpense({ ...newExpense, concept: e.target.value })}
                                    className="w-full rounded-xl border border-white/10 bg-[#0A1513] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#A3E635] focus:outline-none"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                    <select
                                        value={newExpense.frequency}
                                        onChange={(e) => setNewExpense({ ...newExpense, frequency: e.target.value })}
                                        className="rounded-xl border border-white/10 bg-[#0A1513] px-3 py-2 text-xs text-white focus:border-[#A3E635] focus:outline-none"
                                    >
                                        {FREQUENCIES.map((f) => (
                                            <option key={f} value={f}>
                                                {f}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        placeholder="Monto USD"
                                        value={newExpense.amount_usd}
                                        onChange={(e) => setNewExpense({ ...newExpense, amount_usd: e.target.value })}
                                        className="rounded-xl border border-white/10 bg-[#0A1513] px-3 py-2 font-mono text-xs text-white placeholder-slate-500 focus:border-[#A3E635] focus:outline-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#A3E635] py-2 text-xs font-extrabold text-[#050807] hover:brightness-105"
                                >
                                    <Plus className="h-3.5 w-3.5 stroke-[3]" /> Agregar Gasto
                                </button>
                            </form>

                            {/* Lista de gastos */}
                            <div className="space-y-2">
                                {expenses.length === 0 ? (
                                    <div className="rounded-2xl border border-dashed border-white/10 bg-[#050807] p-6 text-center text-xs text-slate-400">
                                        Sin gastos fijos registrados todavía.
                                    </div>
                                ) : (
                                    expenses.map((exp) => (
                                        <div
                                            key={exp.id}
                                            className="rounded-2xl border border-white/10 bg-[#050807] p-3"
                                        >
                                            {editingExpId === exp.id ? (
                                                <div className="space-y-2">
                                                    <input
                                                        value={editExpDraft.concept}
                                                        onChange={(e) =>
                                                            setEditExpDraft({ ...editExpDraft, concept: e.target.value })
                                                        }
                                                        className="w-full rounded-lg border border-white/15 bg-[#0A1513] px-2.5 py-1 text-xs text-white"
                                                    />
                                                    <div className="flex gap-2">
                                                        <select
                                                            value={editExpDraft.frequency}
                                                            onChange={(e) =>
                                                                setEditExpDraft({ ...editExpDraft, frequency: e.target.value })
                                                            }
                                                            className="flex-1 rounded-lg border border-white/15 bg-[#0A1513] px-2 py-1 text-xs text-white"
                                                        >
                                                            {FREQUENCIES.map((f) => (
                                                                <option key={f} value={f}>
                                                                    {f}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            value={editExpDraft.amount_usd}
                                                            onChange={(e) =>
                                                                setEditExpDraft({ ...editExpDraft, amount_usd: e.target.value })
                                                            }
                                                            className="w-20 rounded-lg border border-white/15 bg-[#0A1513] px-2 py-1 font-mono text-xs text-white"
                                                        />
                                                        <button onClick={handleSaveExpenseEdit} className="text-[#A3E635]">
                                                            <Save className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingExpId(null)}
                                                            className="text-slate-400"
                                                        >
                                                            <X className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-bold text-white">{exp.concept}</p>
                                                        <span className="font-mono text-[10px] text-slate-400">
                                                            {exp.frequency}
                                                        </span>
                                                    </div>
                                                    <div className="flex shrink-0 items-center gap-2.5">
                                                        <span className="font-mono text-xs font-extrabold text-rose-300">
                                                            ${Number(exp.amount_usd).toFixed(2)}
                                                        </span>
                                                        <button
                                                            onClick={() => {
                                                                setEditingExpId(exp.id);
                                                                setEditExpDraft({ ...exp });
                                                            }}
                                                            className="text-slate-400 hover:text-[#A3E635]"
                                                        >
                                                            <Edit3 className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                if (window.confirm(`¿Eliminar gasto "${exp.concept}"?`)) {
                                                                    onDeleteExpense(exp.id);
                                                                }
                                                            }}
                                                            className="text-slate-500 hover:text-rose-400"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
