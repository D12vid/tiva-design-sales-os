import React, { useState, useEffect, useCallback } from 'react';
import { Lock, X, ShieldAlert } from 'lucide-react';
import Navbar from './components/Navbar';
import SellerView from './components/SellerView';
import ExecutiveView from './components/ExecutiveView';
import StorefrontView from './components/StorefrontView';
import CartDrawer from './components/CartDrawer';
import {
    INITIAL_SALES,
    INITIAL_EXPENSES,
    INITIAL_PAID_WEEKS
} from './data/seedData';
import { supabase, isSupabaseConfigured } from './lib/supabaseClient';
import { fetchOfficialBcvRate } from './lib/bcvApi';
import {
    getDefault2027SaleDate,
    get2027WeekIdFromDate,
    calculateOrderCommissionUsd,
    getInitialDeliveryStatus
} from './lib/salesRules2027';

const SELLER_PIN = import.meta.env.VITE_SELLER_PIN || '1212';
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '1256';
const TEAM_STORAGE_KEY = 'tiva_team_level_v1';

function getInitialSessionState() {
    try {
        const params = new URLSearchParams(window.location.search);
        const hasProductDeepLink = Boolean(params.get('p') || params.get('producto'));
        const wantsTeamShortcut = params.get('app') === 'equipo';
        const savedLevel =
            localStorage.getItem(TEAM_STORAGE_KEY) ||
            sessionStorage.getItem('tiva_team_level') ||
            null;

        // Si se abre un enlace directo de anuncio (?p=...), siempre muestra la tienda
        if (hasProductDeepLink) {
            return {
                level: savedLevel,
                view: 'store',
                role: savedLevel === 'ejecutivo' ? 'ejecutivo' : 'vendedor',
                openPin: false
            };
        }

        // Si este dispositivo ya inicio sesion como equipo, abre directo en su panel
        if (savedLevel === 'ejecutivo' || savedLevel === 'vendedor') {
            return {
                level: savedLevel,
                view: 'internal',
                role: savedLevel,
                openPin: false
            };
        }

        // Si abrio el acceso directo /?app=equipo sin sesion guardada, pide PIN al instante
        return {
            level: null,
            view: 'store',
            role: 'vendedor',
            openPin: wantsTeamShortcut
        };
    } catch {
        return { level: null, view: 'store', role: 'vendedor', openPin: false };
    }
}

export default function App() {
    const [initialState] = useState(getInitialSessionState);

    // Vista principal: 'store' (Tienda Pública) | 'internal' (Panel Equipo)
    const [viewMode, setViewMode] = useState(initialState.view);
    const [teamAccessLevel, setTeamAccessLevel] = useState(initialState.level);
    const [activeRole, setActiveRole] = useState(initialState.role);

    // Modal de PIN
    const [showPinModal, setShowPinModal] = useState(initialState.openPin);
    const [pinTargetMode, setPinTargetMode] = useState('team'); // 'team' | 'executive_upgrade'
    const [pinInput, setPinInput] = useState('');
    const [pinError, setPinError] = useState('');

    // Estado del Carrito de la Tienda
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [cart, setCart] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_cart_v1');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    // Estados de negocio 2027 (claves limpias v2027)
    const [sales, setSales] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_sales_2027');
            return saved ? JSON.parse(saved) : INITIAL_SALES;
        } catch {
            return INITIAL_SALES;
        }
    });
    const [expenses, setExpenses] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_expenses_v2');
            return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
        } catch {
            return INITIAL_EXPENSES;
        }
    });
    const [paidWeeks, setPaidWeeks] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_paid_weeks_2027');
            return saved ? JSON.parse(saved) : INITIAL_PAID_WEEKS;
        } catch {
            return INITIAL_PAID_WEEKS;
        }
    });
    const [pendingOrders, setPendingOrders] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_pending_orders_2027');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [funnel, setFunnel] = useState(() => {
        try {
            const saved = localStorage.getItem('tiva_funnel_v2');
            return saved ? JSON.parse(saved) : { visitors: 0, leads: 0, exchange_rate: 1000 };
        } catch {
            return { visitors: 0, leads: 0, exchange_rate: 1000 };
        }
    });
    const [bcvSource, setBcvSource] = useState('fallback');

    const isExecutiveUnlocked = teamAccessLevel === 'ejecutivo';

    // Purga automática de caché heredada de 2026 en cualquier dispositivo
    useEffect(() => {
        localStorage.removeItem('tiva_sales_v2');
        localStorage.removeItem('tiva_paid_weeks_v2');
        localStorage.removeItem('tiva_pending_orders_v1');
    }, []);

    useEffect(() => {
        localStorage.setItem('tiva_cart_v1', JSON.stringify(cart));
    }, [cart]);

    useEffect(() => {
        localStorage.setItem('tiva_sales_2027', JSON.stringify(sales));
    }, [sales]);

    useEffect(() => {
        localStorage.setItem('tiva_expenses_v2', JSON.stringify(expenses));
    }, [expenses]);

    useEffect(() => {
        localStorage.setItem('tiva_paid_weeks_2027', JSON.stringify(paidWeeks));
    }, [paidWeeks]);

    useEffect(() => {
        localStorage.setItem('tiva_pending_orders_2027', JSON.stringify(pendingOrders));
    }, [pendingOrders]);

    useEffect(() => {
        localStorage.setItem('tiva_funnel_v2', JSON.stringify(funnel));
    }, [funnel]);

    // Sincronización automática de tasa BCV oficial (API + respaldo en Supabase)
    const syncBcvFromApi = useCallback(
        async (forceRefresh = false) => {
            const result = await fetchOfficialBcvRate(funnel.exchange_rate, forceRefresh);
            if (result?.rate && result.rate > 0) {
                setBcvSource(result.source);
                setFunnel((prev) => ({ ...prev, exchange_rate: result.rate }));

                if (result.source === 'api' && isSupabaseConfigured && supabase) {
                    await supabase.from('funnel_settings').upsert({
                        id: 1,
                        exchange_rate: result.rate,
                        updated_at: new Date().toISOString()
                    });
                }
            }
        },
        [funnel.exchange_rate]
    );

    useEffect(() => {
        syncBcvFromApi(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Carga inicial y suscripción Realtime de Supabase (soporta tablas vacías en 0)
    useEffect(() => {
        if (!isSupabaseConfigured || !supabase) return;

        const fetchAllData = async () => {
            const { data: salesData } = await supabase
                .from('sales')
                .select('*')
                .order('sale_date', { ascending: false });
            if (salesData) setSales(salesData);

            const { data: expensesData } = await supabase
                .from('expenses')
                .select('*')
                .order('created_at', { ascending: true });
            if (expensesData) setExpenses(expensesData);

            const { data: payoutsData } = await supabase.from('weekly_payouts').select('*');
            if (payoutsData) {
                const mapped = {};
                payoutsData.forEach((row) => {
                    mapped[row.week_id] = row.is_paid;
                });
                setPaidWeeks(mapped);
            }

            const { data: pendingData } = await supabase
                .from('pending_orders')
                .select('*')
                .eq('status', 'pending')
                .order('created_at', { ascending: false });
            if (pendingData) setPendingOrders(pendingData);

            const { data: funnelData } = await supabase
                .from('funnel_settings')
                .select('*')
                .eq('id', 1)
                .maybeSingle();
            if (funnelData && funnelData.exchange_rate) {
                setFunnel((prev) => ({
                    ...prev,
                    visitors: Number(funnelData.visitors || prev.visitors),
                    leads: Number(funnelData.leads || prev.leads),
                    exchange_rate:
                        bcvSource === 'api' ? prev.exchange_rate : Number(funnelData.exchange_rate)
                }));
            }
        };

        fetchAllData();

        const channel = supabase
            .channel('realtime:tiva_os_2027')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'sales' }, fetchAllData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, fetchAllData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'weekly_payouts' }, fetchAllData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'pending_orders' }, fetchAllData)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'funnel_settings' }, fetchAllData)
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [bcvSource]);

    // Acciones del Carrito
    const handleAddToCart = (product, osOption = '') => {
        const cartKey = `${product.id}__${osOption || 'std'}`;
        setCart((prev) => {
            const existing = prev.find((i) => i.cartKey === cartKey);
            if (existing) {
                return prev.map((i) => (i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i));
            }
            return [
                ...prev,
                {
                    cartKey,
                    productId: product.id,
                    name: product.name,
                    shortName: product.shortName || product.name,
                    priceUsd: Number(product.priceUsd),
                    os: osOption,
                    qty: 1
                }
            ];
        });
    };

    const handleBuyNow = (product, osOption = '') => {
        const cartKey = `${product.id}__${osOption || 'std'}`;
        setCart((prev) => {
            const exists = prev.some((i) => i.cartKey === cartKey);
            if (exists) return prev;
            return [
                ...prev,
                {
                    cartKey,
                    productId: product.id,
                    name: product.name,
                    shortName: product.shortName || product.name,
                    priceUsd: Number(product.priceUsd),
                    os: osOption,
                    qty: 1
                }
            ];
        });
        setIsCartOpen(true);
    };

    const handleUpdateCartQty = (cartKey, nextQty) => {
        if (nextQty <= 0) {
            setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
            return;
        }
        setCart((prev) => prev.map((i) => (i.cartKey === cartKey ? { ...i, qty: nextQty } : i)));
    };

    const handleRemoveCartItem = (cartKey) => {
        setCart((prev) => prev.filter((i) => i.cartKey !== cartKey));
    };

    const handleClearCart = () => setCart([]);

    // Registro de pedido pendiente desde la Tienda Virtual
    const handleSubmitStoreOrder = async (payload) => {
        const tempOrder = {
            ...payload,
            id: `ord-${Date.now()}`,
            created_at: new Date().toISOString()
        };
        setPendingOrders((prev) => [tempOrder, ...prev]);

        if (isSupabaseConfigured && supabase) {
            const { data } = await supabase.from('pending_orders').insert([payload]).select();
            if (data && data[0]) {
                setPendingOrders((prev) => prev.map((o) => (o.id === tempOrder.id ? data[0] : o)));
            }
        }
    };

    // Confirmar pedido pendiente -> pasa directo a tabla `sales` en 1 clic con reglas 2027
    const handleConfirmPendingOrder = async (order) => {
        const saleDate = getDefault2027SaleDate();
        const weekId = get2027WeekIdFromDate(saleDate);
        const priceUsd = Number(order.total_usd || 0);
        const amountBs = Math.round(Number(order.total_bs || priceUsd * funnel.exchange_rate));

        const newSalePayload = {
            sale_date: saleDate,
            week_id: weekId,
            client_name: order.client_name,
            client_email: order.client_email || null,
            product: order.summary_product,
            price_usd: priceUsd,
            amount_bs: amountBs,
            payment_method: order.payment_method || 'Pago Móvil',
            channel: order.channel || 'Tienda Web',
            commission_usd: calculateOrderCommissionUsd(order),
            delivery_status: getInitialDeliveryStatus(order.summary_product),
            is_template_row: false
        };

        await handleAddSale(newSalePayload);
        setPendingOrders((prev) => prev.filter((o) => o.id !== order.id));

        if (isSupabaseConfigured && supabase && !String(order.id).startsWith('ord-')) {
            await supabase.from('pending_orders').update({ status: 'confirmed' }).eq('id', order.id);
        }
    };

    const handleCancelPendingOrder = async (orderId) => {
        setPendingOrders((prev) => prev.filter((o) => o.id !== orderId));
        if (isSupabaseConfigured && supabase && !String(orderId).startsWith('ord-')) {
            await supabase.from('pending_orders').update({ status: 'cancelled' }).eq('id', orderId);
        }
    };

    // Acceso Equipo persistente (PIN 1212 = Encargada | PIN 1256 = Dirección)
    const handleOpenTeamLogin = () => {
        if (teamAccessLevel) {
            setViewMode('internal');
            setActiveRole(teamAccessLevel === 'ejecutivo' ? 'ejecutivo' : 'vendedor');
            return;
        }
        setPinTargetMode('team');
        setPinInput('');
        setPinError('');
        setShowPinModal(true);
    };

    const handleSelectInternalRole = (role) => {
        if (role === 'vendedor') {
            setActiveRole('vendedor');
            return;
        }
        if (isExecutiveUnlocked) {
            setActiveRole('ejecutivo');
        } else {
            setPinTargetMode('executive_upgrade');
            setPinInput('');
            setPinError('');
            setShowPinModal(true);
        }
    };

    const handleVerifyPin = (e) => {
        e.preventDefault();
        const entered = pinInput.trim();

        if (entered === ADMIN_PIN) {
            setTeamAccessLevel('ejecutivo');
            localStorage.setItem(TEAM_STORAGE_KEY, 'ejecutivo');
            sessionStorage.setItem('tiva_team_level', 'ejecutivo');
            setViewMode('internal');
            setActiveRole('ejecutivo');
            setShowPinModal(false);
            setPinInput('');
            setPinError('');
            return;
        }

        if (pinTargetMode === 'team' && entered === SELLER_PIN) {
            setTeamAccessLevel('vendedor');
            localStorage.setItem(TEAM_STORAGE_KEY, 'vendedor');
            sessionStorage.setItem('tiva_team_level', 'vendedor');
            setViewMode('internal');
            setActiveRole('vendedor');
            setShowPinModal(false);
            setPinInput('');
            setPinError('');
            return;
        }

        setPinError(
            pinTargetMode === 'executive_upgrade'
                ? 'PIN de Dirección incorrecto.'
                : 'PIN incorrecto. Acceso exclusivo para el equipo de Tiva Design.'
        );
    };

    const handleLogoutTeam = () => {
        setTeamAccessLevel(null);
        localStorage.removeItem(TEAM_STORAGE_KEY);
        sessionStorage.removeItem('tiva_team_level');
        setActiveRole('vendedor');
        setViewMode('store');
    };

    // Actualización manual de tasa en Navbar interna
    const handleUpdateExchangeRate = async (newRate) => {
        const numericRate = Number(newRate);
        if (!numericRate || numericRate <= 0) return;

        setFunnel((prev) => ({ ...prev, exchange_rate: numericRate }));
        if (isSupabaseConfigured && supabase) {
            await supabase.from('funnel_settings').upsert({
                id: 1,
                visitors: funnel.visitors,
                leads: funnel.leads,
                exchange_rate: numericRate,
                updated_at: new Date().toISOString()
            });
        }
    };

    const handleToggleWeekPaid = async (weekId) => {
        const nextState = !paidWeeks[weekId];
        setPaidWeeks((prev) => ({ ...prev, [weekId]: nextState }));
        if (isSupabaseConfigured && supabase) {
            await supabase.from('weekly_payouts').upsert({
                week_id: weekId,
                is_paid: nextState,
                paid_at: nextState ? new Date().toISOString() : null,
                updated_at: new Date().toISOString()
            });
        }
    };

    // CRUD Ventas
    const handleAddSale = async (newSale) => {
        const created = { ...newSale, id: `sale-${Date.now()}` };
        setSales((prev) => [created, ...prev]);
        if (isSupabaseConfigured && supabase) {
            await supabase.from('sales').insert([newSale]);
        }
    };

    const handleUpdateSale = async (updated) => {
        setSales((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        if (isSupabaseConfigured && supabase) {
            const { id, created_at, ...payload } = updated;
            await supabase.from('sales').update(payload).eq('id', id);
        }
    };

    const handleDeleteSale = async (id) => {
        setSales((prev) => prev.filter((item) => item.id !== id));
        if (isSupabaseConfigured && supabase) {
            await supabase.from('sales').delete().eq('id', id);
        }
    };

    // CRUD Gastos Fijos
    const handleAddExpense = async (newExpense) => {
        const tempId = `exp-${Date.now()}`;
        const optimistic = { ...newExpense, id: tempId };
        setExpenses((prev) => [...prev, optimistic]);

        if (isSupabaseConfigured && supabase) {
            const { data } = await supabase
                .from('expenses')
                .insert([
                    {
                        concept: newExpense.concept,
                        frequency: newExpense.frequency,
                        amount_usd: Number(newExpense.amount_usd),
                        notes: newExpense.notes || ''
                    }
                ])
                .select();
            if (data && data[0]) {
                setExpenses((prev) => prev.map((e) => (e.id === tempId ? data[0] : e)));
            }
        }
    };

    const handleUpdateExpense = async (updatedExp) => {
        setExpenses((prev) => prev.map((e) => (e.id === updatedExp.id ? updatedExp : e)));
        if (isSupabaseConfigured && supabase) {
            await supabase
                .from('expenses')
                .update({
                    concept: updatedExp.concept,
                    frequency: updatedExp.frequency,
                    amount_usd: Number(updatedExp.amount_usd),
                    notes: updatedExp.notes || ''
                })
                .eq('id', updatedExp.id);
        }
    };

    const handleDeleteExpense = async (id) => {
        setExpenses((prev) => prev.filter((e) => e.id !== id));
        if (isSupabaseConfigured && supabase) {
            await supabase.from('expenses').delete().eq('id', id);
        }
    };

    const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);
    const cartTotalUsd = cart.reduce((acc, item) => acc + Number(item.priceUsd || 0) * item.qty, 0);

    return (
        <div className="tiva-grain min-h-screen text-slate-100">
            {viewMode === 'store' ? (
                <>
                    <StorefrontView
                        exchangeRate={funnel.exchange_rate}
                        bcvSource={bcvSource}
                        onRefreshBcv={() => syncBcvFromApi(true)}
                        cartCount={cartCount}
                        cartTotalUsd={cartTotalUsd}
                        onOpenCart={() => setIsCartOpen(true)}
                        onAddToCart={handleAddToCart}
                        onBuyNow={handleBuyNow}
                        onOpenTeamLogin={handleOpenTeamLogin}
                    />
                    <CartDrawer
                        isOpen={isCartOpen}
                        onClose={() => setIsCartOpen(false)}
                        cart={cart}
                        exchangeRate={funnel.exchange_rate}
                        onUpdateQty={handleUpdateCartQty}
                        onRemoveItem={handleRemoveCartItem}
                        onAddQuickItem={handleAddToCart}
                        onClearCart={handleClearCart}
                        onSubmitOrder={handleSubmitStoreOrder}
                    />
                </>
            ) : (
                <>
                    <Navbar
                        activeRole={activeRole}
                        onSelectRole={handleSelectInternalRole}
                        isExecutiveUnlocked={isExecutiveUnlocked}
                        onBackToStore={() => setViewMode('store')}
                        onLogoutTeam={handleLogoutTeam}
                        isLiveDb={isSupabaseConfigured}
                        exchangeRate={funnel.exchange_rate}
                        onUpdateExchangeRate={handleUpdateExchangeRate}
                        onRefreshBcv={() => syncBcvFromApi(true)}
                        pendingCount={pendingOrders.length}
                    />

                    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                        {activeRole === 'ejecutivo' && isExecutiveUnlocked ? (
                            <ExecutiveView
                                sales={sales}
                                expenses={expenses}
                                funnel={funnel}
                                setFunnel={setFunnel}
                                paidWeeks={paidWeeks}
                                onToggleWeekPaid={handleToggleWeekPaid}
                                onUpdateSale={handleUpdateSale}
                                onDeleteSale={handleDeleteSale}
                                onAddExpense={handleAddExpense}
                                onUpdateExpense={handleUpdateExpense}
                                onDeleteExpense={handleDeleteExpense}
                            />
                        ) : (
                            <SellerView
                                sales={sales}
                                paidWeeks={paidWeeks}
                                pendingOrders={pendingOrders}
                                exchangeRate={funnel.exchange_rate}
                                onAddSale={handleAddSale}
                                onUpdateSale={handleUpdateSale}
                                onDeleteSale={handleDeleteSale}
                                onConfirmPendingOrder={handleConfirmPendingOrder}
                                onCancelPendingOrder={handleCancelPendingOrder}
                                canDelete={isExecutiveUnlocked}
                            />
                        )}
                    </main>
                </>
            )}

            {/* Modal de Acceso Equipo (PIN 1212 / 1256) */}
            {showPinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm rounded-2xl border border-[#A3E635]/25 bg-[#0A1513] p-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#A3E635]/15 text-[#A3E635]">
                                    <Lock className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-white">
                                        {pinTargetMode === 'executive_upgrade' ? 'Acceso Dirección' : 'Acceso Equipo Tiva'}
                                    </h3>
                                    <p className="text-[11px] text-slate-400">
                                        {pinTargetMode === 'executive_upgrade'
                                            ? 'Ingresa el PIN de administrador'
                                            : 'Ingresa tu PIN de Vendedor o Dirección'}
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowPinModal(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={handleVerifyPin} className="mt-5 space-y-4">
                            <input
                                type="password"
                                autoFocus
                                placeholder="••••"
                                value={pinInput}
                                onChange={(e) => setPinInput(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-[#050807] px-4 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                                required
                            />

                            {pinError && (
                                <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-300">
                                    <ShieldAlert className="h-4 w-4 shrink-0" />
                                    <span>{pinError}</span>
                                </div>
                            )}

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPinModal(false)}
                                    className="w-1/2 rounded-xl border border-white/10 bg-[#050807] py-2 text-xs font-medium text-slate-300 hover:bg-white/5"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="w-1/2 rounded-xl bg-[#A3E635] py-2 text-xs font-extrabold text-[#050807] hover:brightness-105"
                                >
                                    Ingresar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}