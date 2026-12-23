import React, { useState, useEffect } from 'react';
import {
    Store,
    RefreshCw,
    Check,
    UserCheck,
    ShieldCheck,
    Database,
    LogOut
} from 'lucide-react';

export function TivaLogo({ className = 'h-9 w-9 rounded-xl' }) {
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <div
            className={`flex shrink-0 items-center justify-center overflow-hidden border border-[#A3E635]/40 bg-[#083335] shadow-inner shadow-[#A3E635]/10 ${className}`}
        >
            {!imgFailed ? (
                <img
                    src="/images/tiva-logo.png"
                    alt="Tiva Design"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                />
            ) : (
                <span className="select-none font-sans text-[11px] font-black tracking-tight text-white">
                    Tiva
                </span>
            )}
        </div>
    );
}

export default function Navbar({
    activeRole = 'vendedor',
    onSelectRole = () => { },
    isExecutiveUnlocked = false,
    onBackToStore = () => { },
    onLogoutTeam = () => { },
    isLiveDb = false,
    exchangeRate = 1000,
    onUpdateExchangeRate = () => { },
    onRefreshBcv = () => { },
    pendingCount = 0
}) {
    const [rateDraft, setRateDraft] = useState(String(Number(exchangeRate).toFixed(2)));
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        setRateDraft(String(Number(exchangeRate).toFixed(2)));
    }, [exchangeRate]);

    const handleSaveRate = (e) => {
        e.preventDefault();
        const parsed = Number(rateDraft);
        if (parsed > 0) {
            onUpdateExchangeRate(parsed);
        }
    };

    const handleSync = async () => {
        setRefreshing(true);
        await onRefreshBcv();
        setTimeout(() => setRefreshing(false), 500);
    };

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050807]/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                {/* Marca */}
                <div className="flex items-center gap-3">
                    <TivaLogo className="h-9 w-9 rounded-xl" />
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-extrabold tracking-tight text-white">
                                TIVA <span className="text-[#A3E635]">DESIGN</span>
                            </span>
                            <span className="rounded bg-[#A3E635]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#A3E635]">
                                SALES OS 2027
                            </span>
                        </div>
                        <p className="font-mono text-[10px] text-slate-400">
                            Panel Interno · {activeRole === 'ejecutivo' ? 'Dirección' : 'Ventas'}
                        </p>
                    </div>
                </div>

                {/* Controles */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={onBackToStore}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A1513] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-[#A3E635]/40 hover:text-[#A3E635]"
                    >
                        <Store className="h-3.5 w-3.5 text-[#A3E635]" />
                        Ver Tienda
                    </button>

                    {/* Tasa BCV editable + sync */}
                    <form
                        onSubmit={handleSaveRate}
                        className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A1513] px-2.5 py-1"
                    >
                        <button
                            type="button"
                            onClick={handleSync}
                            title="Sincronizar tasa BCV oficial"
                            className="text-[#A3E635] transition hover:brightness-125"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                        </button>
                        <span className="font-mono text-[10px] text-slate-400">BCV:</span>
                        <input
                            type="number"
                            step="0.01"
                            value={rateDraft}
                            onChange={(e) => setRateDraft(e.target.value)}
                            className="w-16 bg-transparent font-mono text-xs font-bold text-white focus:outline-none"
                        />
                        <button
                            type="submit"
                            title="Guardar tasa manual"
                            className="rounded-lg bg-[#A3E635]/15 p-1 text-[#A3E635] hover:bg-[#A3E635]/30"
                        >
                            <Check className="h-3 w-3" />
                        </button>
                    </form>

                    {/* Selector de rol */}
                    <div className="flex items-center rounded-xl border border-white/10 bg-[#0A1513] p-0.5">
                        <button
                            onClick={() => onSelectRole('vendedor')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeRole === 'vendedor'
                                    ? 'bg-[#A3E635] text-[#050807]'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            <UserCheck className="h-3.5 w-3.5" />
                            Vendedor
                            {pendingCount > 0 && (
                                <span
                                    className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-extrabold ${activeRole === 'vendedor'
                                            ? 'bg-[#050807] text-[#A3E635]'
                                            : 'bg-rose-500 text-white'
                                        }`}
                                >
                                    {pendingCount}
                                </span>
                            )}
                        </button>
                        <button
                            onClick={() => onSelectRole('ejecutivo')}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeRole === 'ejecutivo' && isExecutiveUnlocked
                                    ? 'bg-[#A3E635] text-[#050807]'
                                    : 'text-slate-400 hover:text-white'
                                }`}
                        >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            Ejecutivo
                        </button>
                    </div>

                    {/* Estado DB */}
                    <span
                        className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-bold sm:inline-flex ${isLiveDb
                                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                            }`}
                    >
                        <Database className="h-3 w-3" />
                        {isLiveDb ? 'Live' : 'Local'}
                    </span>

                    {/* Salir */}
                    <button
                        onClick={onLogoutTeam}
                        title="Cerrar sesión del panel interno"
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Salir</span>
                    </button>
                </div>
            </div>
        </header>
    );
}