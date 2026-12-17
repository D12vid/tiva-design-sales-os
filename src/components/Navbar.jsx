import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    UserCheck,
    Database,
    Lock,
    LogOut,
    RefreshCw,
    Check,
    Store
} from 'lucide-react';

export function TivaLogo({ className = 'h-11 w-11' }) {
    return (
        <div
            className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#A3E635]/40 bg-[#083335] shadow-lg shadow-[#A3E635]/15 ${className}`}
            title="Tiva Design — @tivadesign_"
        >
            <svg viewBox="0 0 120 120" className="h-full w-full p-1.5">
                <rect width="120" height="120" rx="18" fill="#083335" />
                <path d="M 16 44 Q 62 32 104 45 L 103 53 Q 62 42 16 52 Z" fill="#F3F4F6" />
                <rect x="24" y="47" width="12" height="35" rx="1.5" fill="#F3F4F6" />
                <rect x="44" y="54" width="10" height="28" rx="1.5" fill="#F3F4F6" />
                <path d="M 59 54 L 69 54 L 73.5 72 L 78 54 L 88 54 L 78.5 82 L 68.5 82 Z" fill="#F3F4F6" />
                <path
                    d="M 91 58 Q 98 53 106 58 L 106 82 L 97 82 L 97 79 Q 93 83 89 80 Q 85 76 89 70 Q 93 66 98 67 L 98 62 Q 94 60 91 63 Z M 97 72 Q 93 72 93 75 Q 93 77 97 76 Z"
                    fill="#F3F4F6"
                />
            </svg>
        </div>
    );
}

export default function Navbar({
    activeRole,
    onSelectRole,
    isExecutiveUnlocked,
    onBackToStore,
    onLogoutTeam,
    auditCleanMode,
    setAuditCleanMode,
    isLiveDb,
    exchangeRate = 1000,
    onUpdateExchangeRate = () => { },
    onRefreshBcv = () => { },
    pendingCount = 0
}) {
    const [rateDraft, setRateDraft] = useState(exchangeRate);
    const [savedNotice, setSavedNotice] = useState(false);
    const [syncing, setSyncing] = useState(false);

    useEffect(() => {
        setRateDraft(exchangeRate);
    }, [exchangeRate]);

    const handleSaveRate = (e) => {
        e.preventDefault();
        const numeric = Number(rateDraft);
        if (numeric > 0) {
            onUpdateExchangeRate(numeric);
            setSavedNotice(true);
            setTimeout(() => setSavedNotice(false), 1800);
        }
    };

    const handleAutoSync = async () => {
        setSyncing(true);
        await onRefreshBcv();
        setTimeout(() => setSyncing(false), 450);
    };

    return (
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050807]/90 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                <div className="flex items-center gap-3.5">
                    <TivaLogo className="h-10 w-10" />
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-base font-extrabold tracking-tight text-white">
                                TIVA <span className="text-[#A3E635]">DESIGN</span>
                            </span>
                            <span className="rounded-full border border-[#A3E635]/35 bg-[#A3E635]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#A3E635]">
                                SALES OS
                            </span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                            Panel Interno • {isExecutiveUnlocked ? 'Dirección' : 'Encargada de Ventas'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Botón volver a la Tienda Pública */}
                    <button
                        onClick={onBackToStore}
                        className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                    >
                        <Store className="h-3.5 w-3.5 text-[#A3E635]" />
                        Ver Tienda
                    </button>

                    {/* Tasa del Día BCV */}
                    <form
                        onSubmit={handleSaveRate}
                        className="flex items-center gap-1.5 rounded-xl border border-[#A3E635]/30 bg-[#0A1513] px-2.5 py-1"
                        title="Tasa BCV activa"
                    >
                        <button
                            type="button"
                            onClick={handleAutoSync}
                            title="Consultar API BCV oficial"
                            className="rounded p-1 text-[#A3E635] hover:bg-white/5"
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
                        </button>
                        <span className="font-mono text-[10px] font-semibold text-slate-400">BCV:</span>
                        <input
                            type="number"
                            step="0.01"
                            min="1"
                            value={rateDraft}
                            onChange={(e) => {
                                setRateDraft(e.target.value);
                                const val = Number(e.target.value);
                                if (val > 0) onUpdateExchangeRate(val);
                            }}
                            className="w-20 rounded-lg border border-white/10 bg-[#050807] px-2 py-0.5 text-center font-mono text-xs font-extrabold text-[#A3E635] focus:border-[#A3E635] focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="rounded-md bg-[#A3E635]/20 p-1 text-[#A3E635] hover:bg-[#A3E635]/30"
                            title="Guardar tasa en Supabase"
                        >
                            <Check className="h-3 w-3" />
                        </button>
                        {savedNotice && <span className="text-[10px] font-bold text-emerald-400">OK</span>}
                    </form>

                    {/* Selector de Rol Interno */}
                    <div className="flex rounded-xl border border-white/10 bg-[#0A1513] p-1">
                        <button
                            onClick={() => onSelectRole('vendedor')}
                            className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeRole === 'vendedor'
                                ? 'bg-[#A3E635] text-[#050807]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            <UserCheck className="h-3.5 w-3.5" />
                            Vendedor
                            {pendingCount > 0 && (
                                <span className="ml-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[10px] font-bold text-white">
                                    {pendingCount}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => onSelectRole('ejecutivo')}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${activeRole === 'ejecutivo'
                                ? 'bg-[#A3E635] text-[#050807]'
                                : 'text-slate-300 hover:text-white'
                                }`}
                        >
                            {isExecutiveUnlocked ? (
                                <ShieldCheck className="h-3.5 w-3.5" />
                            ) : (
                                <Lock className="h-3.5 w-3.5 text-[#A3E635]" />
                            )}
                            Ejecutivo
                        </button>
                    </div>

                    {activeRole === 'ejecutivo' && isExecutiveUnlocked && (
                        <button
                            onClick={() => setAuditCleanMode(!auditCleanMode)}
                            className="rounded-xl border border-white/10 bg-[#0A1513] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#A3E635]/50"
                        >
                            {auditCleanMode ? 'Depurada (116)' : 'Original (121)'}
                        </button>
                    )}

                    <div className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-[#0A1513] px-2.5 py-1.5 text-[11px] xl:flex">
                        <Database className={`h-3.5 w-3.5 ${isLiveDb ? 'text-[#A3E635]' : 'text-amber-400'}`} />
                        <span className="font-mono text-slate-300">{isLiveDb ? 'Live' : 'Local'}</span>
                    </div>

                    <button
                        onClick={onLogoutTeam}
                        title="Cerrar sesión de equipo y volver a la tienda"
                        className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Salir
                    </button>
                </div>
            </div>
        </header>
    );
}