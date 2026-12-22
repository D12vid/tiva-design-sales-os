import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag,
    ArrowRight,
    Check,
    RefreshCw,
    ShieldCheck,
    Laptop,
    MessageCircle,
    Instagram,
    Lock,
    ChevronDown,
    Zap,
    TrendingUp,
    Package
} from 'lucide-react';
import { TivaLogo } from './Navbar';
import {
    TIVA_BRAND,
    STORE_CATEGORIES,
    STORE_PRODUCTS,
    META_ADS_PLANS,
    STORE_PROCESS_STEPS,
    STORE_FAQS
} from '../data/storeCatalog';
import { formatBs } from '../lib/bcvApi';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

function ProductThumbnail({ src, alt }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#050807] text-[#A3E635]/70">
                <Package className="h-4 w-4" />
            </div>
        );
    }

    return (
        <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black p-0.5">
            <img
                src={src}
                alt={alt}
                loading="lazy"
                onError={() => setFailed(true)}
                className="h-full w-full object-contain"
            />
        </div>
    );
}

function ProductVisualShowcase({ product }) {
    const [failedSingle, setFailedSingle] = useState(false);

    if (product.bundleImages?.length > 1) {
        return (
            <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black p-4 sm:h-64">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,230,53,0.12),transparent_68%)]" />
                <div className="relative flex items-center justify-center">
                    <img
                        src={product.bundleImages[0]}
                        alt={product.name}
                        className="relative z-10 h-44 w-auto -mr-6 -rotate-3 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition duration-500 hover:scale-105 sm:h-52"
                    />
                    <img
                        src={product.bundleImages[1]}
                        alt={product.name}
                        className="relative z-20 h-44 w-auto rotate-3 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition duration-500 hover:scale-105 sm:h-52"
                    />
                </div>
            </div>
        );
    }

    if (!product.image || failedSingle) {
        return null;
    }

    return (
        <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black p-4 sm:h-64">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,230,53,0.12),transparent_68%)]" />
            <img
                src={product.image}
                alt={product.name}
                onError={() => setFailedSingle(true)}
                className="relative z-10 h-full w-auto max-w-full object-contain transition duration-500 hover:scale-105"
            />
        </div>
    );
}

function HeroVisual() {
    const [heroImgFailed, setHeroImgFailed] = useState(false);

    if (!heroImgFailed && TIVA_BRAND.heroImage) {
        return (
            <div className="relative mx-auto w-full max-w-md lg:max-w-lg">
                <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-[#A3E635]/15 blur-3xl" />
                <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative overflow-hidden rounded-3xl border border-[#A3E635]/30 bg-black shadow-[0_25px_70px_-15px_rgba(163,230,53,0.28)]"
                >
                    <img
                        src={TIVA_BRAND.heroImage}
                        alt="Tiva Design — Soluciones Digitales"
                        onError={() => setHeroImgFailed(true)}
                        className="h-auto w-full object-cover"
                    />
                </motion.div>
            </div>
        );
    }

    return (
        <div className="relative mx-auto flex w-full max-w-md flex-col items-center">
            <div className="pointer-events-none absolute -inset-4 rounded-full bg-[#A3E635]/12 blur-3xl" />

            <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-full overflow-hidden rounded-3xl border border-[#A3E635]/30 bg-black p-5 shadow-[0_25px_70px_-15px_rgba(163,230,53,0.28)]"
            >
                <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                        <span className="h-2.5 w-2.5 rounded-full bg-[#A3E635]" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        CATÁLOGO 2027 · EN STOCK
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {[
                        { src: '/images/adobe-2027.jpg', label: 'Adobe 2027' },
                        { src: '/images/office-pro.jpg', label: 'Office Pro' },
                        { src: '/images/autodesk-2027.jpg', label: 'Autodesk 2027' },
                        { src: '/images/coreldraw-2027.jpg', label: 'CorelDRAW 2027' }
                    ].map((box) => (
                        <div
                            key={box.label}
                            className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#050807] p-2.5"
                        >
                            <img
                                src={box.src}
                                alt={box.label}
                                className="h-28 w-auto object-contain transition duration-300 hover:scale-105"
                            />
                            <span className="mt-1.5 font-mono text-[10px] font-semibold text-slate-300">
                                {box.label}
                            </span>
                        </div>
                    ))}
                </div>
            </motion.div>

            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <div className="tiva-glass rounded-xl px-3 py-2 text-[11px]">
                    <span className="block font-mono text-[9px] uppercase text-[#A3E635]">
                        Entrega Directa
                    </span>
                    <strong className="text-white">Google Drive & AnyDesk</strong>
                </div>
                <div className="tiva-glass rounded-xl px-3 py-2 text-[11px]">
                    <span className="block font-mono text-[9px] uppercase text-[#A3E635]">
                        Garantía Activa
                    </span>
                    <strong className="text-white">Windows & macOS</strong>
                </div>
            </div>
        </div>
    );
}

export default function StorefrontView({
    exchangeRate,
    bcvSource,
    onRefreshBcv,
    cartCount,
    onOpenCart,
    onAddToCart,
    onOpenTeamLogin
}) {
    const [activeCategory, setActiveCategory] = useState('software');
    const [selectedProductId, setSelectedProductId] = useState('adobe-2027');
    const [selectedOs, setSelectedOs] = useState('Windows');
    const [selectedAdsPlan, setSelectedAdsPlan] = useState(META_ADS_PLANS[3]);
    const [openFaqIdx, setOpenFaqIdx] = useState(0);
    const [addedToast, setAddedToast] = useState('');
    const [refreshingBcv, setRefreshingBcv] = useState(false);

    const categoryProducts = STORE_PRODUCTS.filter((p) => p.category === activeCategory);
    const currentProduct =
        categoryProducts.find((p) => p.id === selectedProductId) || categoryProducts[0];

    const handleSelectCategory = (catId) => {
        setActiveCategory(catId);
        if (catId !== 'ads') {
            const first = STORE_PRODUCTS.find((p) => p.category === catId);
            if (first) {
                setSelectedProductId(first.id);
                setSelectedOs(first.osOptions?.[0] || '');
            }
        }
    };

    const handleSelectProduct = (prod) => {
        setSelectedProductId(prod.id);
        setSelectedOs(prod.osOptions?.[0] || '');
    };

    const triggerToast = (label) => {
        setAddedToast(label);
        setTimeout(() => setAddedToast(''), 2200);
    };

    const handleAddCurrentProduct = () => {
        if (!currentProduct) return;
        const osToUse =
            currentProduct.osOptions?.length > 0 ? selectedOs || currentProduct.osOptions[0] : '';
        onAddToCart(currentProduct, osToUse);
        triggerToast(`${currentProduct.shortName} agregado al carrito`);
    };

    const handleAddAdsPlan = () => {
        const adsItem = {
            id: selectedAdsPlan.id,
            name: `Plan Meta Ads (${selectedAdsPlan.days} Días)`,
            shortName: `Meta Ads ${selectedAdsPlan.days}D`,
            priceUsd: selectedAdsPlan.priceUsd,
            category: 'ads'
        };
        onAddToCart(adsItem, selectedAdsPlan.reach);
        triggerToast(`Plan Meta Ads (${selectedAdsPlan.days} días) agregado`);
    };

    const handleManualBcvSync = async () => {
        setRefreshingBcv(true);
        await onRefreshBcv();
        setTimeout(() => setRefreshingBcv(false), 500);
    };

    const jumpToCategory = (catId) => {
        handleSelectCategory(catId);
        document.getElementById('soluciones')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="relative min-h-screen bg-[#050807] text-[#F4F7F5]">
            {/* Toast flotante */}
            <AnimatePresence>
                {addedToast && (
                    <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.96 }}
                        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 rounded-xl border border-[#A3E635]/40 bg-[#0A1513] px-4 py-3 text-xs font-semibold text-white shadow-2xl shadow-black/60"
                    >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#A3E635] text-[#050807]">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                        </span>
                        <span>{addedToast}</span>
                        <button
                            onClick={onOpenCart}
                            className="ml-1 font-mono text-[11px] font-bold text-[#A3E635] underline"
                        >
                            Ver carrito
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* NAVBAR FLOTANTE TIPO PÍLDORA */}
            <div className="fixed left-0 right-0 top-4 z-40 px-4">
                <nav className="tiva-glass mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-full px-3.5 py-2 shadow-2xl shadow-black/60 sm:px-5">
                    <a href="#inicio" className="flex items-center gap-2.5">
                        <TivaLogo className="h-8 w-8 rounded-lg" />
                        <span className="text-sm font-extrabold tracking-tight text-white">
                            TIVA <span className="text-[#A3E635]">DESIGN</span>
                        </span>
                    </a>

                    <div className="hidden items-center gap-1 md:flex">
                        {[
                            { href: '#inicio', label: 'Inicio' },
                            { href: '#soluciones', label: 'Soluciones' },
                            { href: '#proceso', label: 'Proceso' },
                            { href: '#faq', label: 'FAQ' }
                        ].map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleManualBcvSync}
                            title="Actualizar tasa BCV oficial"
                            className="hidden items-center gap-1.5 rounded-full border border-[#A3E635]/25 bg-[#050807]/80 px-3 py-1.5 font-mono text-[11px] font-semibold text-[#A3E635] transition hover:border-[#A3E635]/60 sm:inline-flex"
                        >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
                            BCV {Number(exchangeRate).toFixed(2)}
                            <RefreshCw className={`h-3 w-3 ${refreshingBcv ? 'animate-spin' : ''}`} />
                        </button>

                        <a
                            href={`https://wa.me/${TIVA_BRAND.whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp Tiva Design"
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-300 transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                        >
                            <MessageCircle className="h-4 w-4" />
                        </a>

                        <a
                            href={TIVA_BRAND.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Instagram @tivadesign_"
                            className="hidden h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-300 transition hover:border-[#A3E635]/50 hover:text-[#A3E635] sm:flex"
                        >
                            <Instagram className="h-4 w-4" />
                        </a>

                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={onOpenCart}
                            className="relative flex items-center gap-1.5 rounded-full bg-[#A3E635] px-3.5 py-1.5 text-xs font-extrabold text-[#050807] shadow-md shadow-[#A3E635]/20 transition hover:brightness-105"
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Carrito</span>
                            {cartCount > 0 && (
                                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#050807] px-1 font-mono text-[10px] font-bold text-[#A3E635]">
                                    {cartCount}
                                </span>
                            )}
                        </motion.button>
                    </div>
                </nav>
            </div>

            {/* SECCIÓN 01 · HERO CINEMATOGRÁFICO */}
            <section
                id="inicio"
                className="relative flex min-h-[92vh] flex-col justify-between overflow-hidden px-4 pb-10 pt-28 sm:px-6 lg:pt-32"
            >
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <svg
                        viewBox="0 0 1440 900"
                        fill="none"
                        className="h-full w-full object-cover opacity-30"
                        preserveAspectRatio="xMidYMid slice"
                    >
                        {[160, 240, 320, 410, 510, 620, 740, 870].map((r, i) => (
                            <ellipse
                                key={i}
                                cx="980"
                                cy="440"
                                rx={r * 1.18}
                                ry={r * 0.72}
                                stroke="#A3E635"
                                strokeOpacity={Math.max(0.05, 0.24 - i * 0.025)}
                                strokeWidth="1"
                            />
                        ))}
                        {[180, 300, 440].map((r, i) => (
                            <circle
                                key={`l-${i}`}
                                cx="180"
                                cy="240"
                                r={r}
                                stroke="#10B981"
                                strokeOpacity="0.1"
                                strokeWidth="1"
                            />
                        ))}
                    </svg>
                    <div className="absolute right-[12%] top-[22%] h-80 w-80 rounded-full bg-[#A3E635]/12 blur-[120px]" />
                    <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#050807] to-transparent" />
                </div>

                <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-12 lg:grid-cols-12">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.55, ease: SMOOTH_EASE }}
                        className="lg:col-span-6"
                    >
                        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            <span className="h-[1px] w-7 bg-[#A3E635]" />
                            01 · TIVA DESIGN 2027
                        </div>

                        <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
                            Tu estudio digital de{' '}
                            <span className="bg-gradient-to-r from-[#A3E635] to-emerald-300 bg-clip-text text-transparent">
                                software y diseño.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                            Programas profesionales de pago único (Adobe, Office, Autodesk, CorelDRAW y CapCut),
                            diseño gráfico estratégico y campañas de Meta Ads. Cotiza en vivo a tasa BCV y envía tu
                            pedido en segundos.
                        </p>

                        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#A3E635]/25 bg-[#0A1513] px-3.5 py-1.5 font-mono text-[11px] text-slate-300 sm:hidden">
                            <span className="h-2 w-2 rounded-full bg-[#A3E635]" />
                            Tasa BCV activa:{' '}
                            <strong className="text-[#A3E635]">{Number(exchangeRate).toFixed(2)} Bs/$</strong>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3">
                            <motion.a
                                whileTap={{ scale: 0.97 }}
                                href="#soluciones"
                                className="inline-flex items-center gap-2 rounded-full bg-[#A3E635] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/25 transition hover:brightness-105"
                            >
                                Ver Soluciones
                                <ArrowRight className="h-4 w-4" />
                            </motion.a>

                            <motion.a
                                whileTap={{ scale: 0.97 }}
                                href={`https://wa.me/${TIVA_BRAND.whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                            >
                                <MessageCircle className="h-4 w-4" />
                                Hablar por WhatsApp
                            </motion.a>
                        </div>

                        <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
                            <div>
                                <p className="font-mono text-lg font-extrabold text-white">Pago Único</p>
                                <p className="text-[11px] text-slate-400">Sin mensualidades</p>
                            </div>
                            <div>
                                <p className="font-mono text-lg font-extrabold text-[#A3E635]">BCV Live</p>
                                <p className="text-[11px] text-slate-400">
                                    {bcvSource === 'api' ? 'Sincronizado vía API' : 'Cálculo automático'}
                                </p>
                            </div>
                            <div>
                                <p className="font-mono text-lg font-extrabold text-white">10:00 p.m.</p>
                                <p className="text-[11px] text-slate-400">Atención diaria corrida</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.65, ease: SMOOTH_EASE, delay: 0.1 }}
                        className="relative flex items-center justify-center lg:col-span-6"
                    >
                        <HeroVisual />
                    </motion.div>
                </div>

                <div className="relative z-10 mx-auto mt-10 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                        {STORE_CATEGORIES.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => jumpToCategory(cat.id)}
                                className="group flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-slate-400 transition hover:text-[#A3E635]"
                            >
                                <span className="font-bold text-[#A3E635]">{cat.code} ·</span>
                                <span>{cat.label}</span>
                            </button>
                        ))}
                    </div>
                    <a
                        href="#soluciones"
                        className="hidden items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-300 transition hover:border-[#A3E635]/50 hover:text-white md:inline-flex"
                    >
                        Explorar Catálogo <ChevronDown className="h-3.5 w-3.5 text-[#A3E635]" />
                    </a>
                </div>
            </section>

            {/* SECCIÓN 02 · EXPLORADOR INTERACTIVO DE SOLUCIONES */}
            <section id="soluciones" className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
                <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            02 · CATÁLOGO INTERACTIVO
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                            Elige tu solución y arma tu pedido.
                        </h2>
                    </div>

                    <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/10 bg-[#0A1513] p-1.5">
                        {STORE_CATEGORIES.map((cat) => {
                            const active = activeCategory === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => handleSelectCategory(cat.id)}
                                    className={`relative rounded-xl px-3.5 py-2 text-xs font-bold transition ${active ? 'text-[#050807]' : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="activeStoreCategory"
                                            transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                                            className="absolute inset-0 rounded-xl bg-[#A3E635]"
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-1.5">
                                        <span className="font-mono text-[10px] opacity-75">{cat.code}</span>
                                        {cat.short}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {activeCategory === 'ads' ? (
                    <motion.div
                        key="ads-explorer"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
                    >
                        <div className="space-y-2.5 lg:col-span-5">
                            {META_ADS_PLANS.map((plan) => {
                                const isSelected = selectedAdsPlan.id === plan.id;
                                return (
                                    <button
                                        key={plan.id}
                                        onClick={() => setSelectedAdsPlan(plan)}
                                        className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${isSelected
                                            ? 'border-[#A3E635] bg-[#0A1513] shadow-lg shadow-[#A3E635]/10'
                                            : 'border-white/10 bg-[#0A1513]/50 hover:border-white/25'
                                            }`}
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-xs font-bold text-[#A3E635]">
                                                    {plan.days} DÍAS
                                                </span>
                                                {plan.badge && (
                                                    <span className="rounded-full bg-[#A3E635]/15 px-2 py-0.5 font-mono text-[9px] font-bold text-[#A3E635]">
                                                        {plan.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mt-1 text-xs text-slate-300">Alcance: {plan.reach}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="font-mono text-base font-extrabold text-white">
                                                ${plan.priceUsd}
                                            </span>
                                            <span className="block font-mono text-[10px] text-slate-400">USD BCV</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-col justify-between rounded-3xl border border-[#A3E635]/25 bg-[#0A1513] p-6 sm:p-8 lg:col-span-7">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                        PUBLICIDAD DIGITAL
                                    </span>
                                    <span className="rounded bg-[#A3E635] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#050807]">
                                        META ADS
                                    </span>
                                </div>

                                <h3 className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">
                                    Campaña Optimizada — {selectedAdsPlan.days} Días
                                </h3>
                                <p className="mt-2 text-sm text-slate-300">
                                    Impulsa tus publicaciones o campañas de mensajes en Instagram y Facebook con
                                    segmentación estratégica para atraer clientes reales a tu WhatsApp.
                                </p>

                                <div className="mt-6 rounded-2xl border border-white/10 bg-[#050807] p-4">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                        Alcance estimado de campaña
                                    </span>
                                    <p className="mt-1 flex items-center gap-2 text-lg font-extrabold text-[#A3E635]">
                                        <TrendingUp className="h-5 w-5" />
                                        {selectedAdsPlan.reach}
                                    </p>
                                </div>

                                <ul className="mt-6 space-y-2.5 text-xs text-slate-200 sm:text-sm">
                                    {[
                                        'Configuración profesional desde Administrador de Anuncios',
                                        'Segmentación por ubicación, intereses y comportamiento real',
                                        'Optimización diaria del presupuesto para bajar costo por mensaje',
                                        'Reporte final de resultados y recomendaciones'
                                    ].map((item) => (
                                        <li key={item} className="flex items-start gap-2.5">
                                            <span className="font-mono font-bold text-[#A3E635]">—</span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                                <div>
                                    <span className="font-mono text-3xl font-extrabold text-white">
                                        ${selectedAdsPlan.priceUsd} USD
                                    </span>
                                    <span className="block font-mono text-xs font-semibold text-[#A3E635]">
                                        ≈ {formatBs(selectedAdsPlan.priceUsd, exchangeRate)} Bs (Tasa BCV)
                                    </span>
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.97 }}
                                    onClick={handleAddAdsPlan}
                                    className="inline-flex items-center gap-2 rounded-full bg-[#A3E635] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/20 hover:brightness-105"
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Agregar Plan al Carrito
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                        {/* Lista izquierda con miniaturas de cada caja */}
                        <div className="space-y-2.5 lg:col-span-5">
                            {categoryProducts.map((prod) => {
                                const isSelected = currentProduct?.id === prod.id;
                                return (
                                    <button
                                        key={prod.id}
                                        onClick={() => handleSelectProduct(prod)}
                                        className={`group flex w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${isSelected
                                            ? 'border-[#A3E635] bg-[#0A1513] shadow-lg shadow-[#A3E635]/10'
                                            : 'border-white/10 bg-[#0A1513]/45 hover:border-white/25 hover:bg-[#0A1513]/80'
                                            }`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <ProductThumbnail src={prod.image} alt={prod.shortName} />
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] font-bold text-[#A3E635]">
                                                        {prod.code}
                                                    </span>
                                                    <span className="truncate font-mono text-[10px] uppercase text-slate-400">
                                                        {prod.osLabel}
                                                    </span>
                                                </div>
                                                <p className="mt-0.5 truncate text-sm font-bold text-white">{prod.name}</p>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <span className="font-mono text-base font-extrabold text-white">
                                                ${prod.priceUsd}
                                            </span>
                                            {prod.compareAtUsd && (
                                                <span className="ml-1.5 font-mono text-[11px] text-slate-500 line-through">
                                                    ${prod.compareAtUsd}
                                                </span>
                                            )}
                                            <span className="block font-mono text-[10px] text-[#A3E635]">USD</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Tarjeta derecha con vitrina visual 3D */}
                        <div className="lg:col-span-7">
                            <AnimatePresence mode="wait">
                                {currentProduct && (
                                    <motion.div
                                        key={currentProduct.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                                        className="flex h-full flex-col justify-between rounded-3xl border border-[#A3E635]/25 bg-[#0A1513] p-6 sm:p-8"
                                    >
                                        <div>
                                            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                                        {currentProduct.code} · {currentProduct.osLabel}
                                                    </span>
                                                    {currentProduct.badge && (
                                                        <span className="rounded bg-[#A3E635] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#050807]">
                                                            {currentProduct.badge}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#050807] px-2.5 py-1 text-[11px] text-slate-300">
                                                    <ShieldCheck className="h-3.5 w-3.5 text-[#A3E635]" />
                                                    Garantía Tiva
                                                </span>
                                            </div>

                                            {/* Vitrina de la caja 3D */}
                                            <ProductVisualShowcase key={currentProduct.id} product={currentProduct} />

                                            <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                                                {currentProduct.name}
                                            </h3>
                                            <p className="mt-1 text-xs font-semibold text-[#A3E635]">
                                                {currentProduct.tagline}
                                            </p>
                                            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                                                {currentProduct.description}
                                            </p>

                                            {currentProduct.osOptions?.length > 0 && (
                                                <div className="mt-5">
                                                    <span className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                        <Laptop className="h-3.5 w-3.5 text-[#A3E635]" />
                                                        Selecciona tu sistema operativo:
                                                    </span>
                                                    <div className="flex flex-wrap gap-2">
                                                        {currentProduct.osOptions.map((os) => (
                                                            <button
                                                                key={os}
                                                                type="button"
                                                                onClick={() => setSelectedOs(os)}
                                                                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${selectedOs === os
                                                                    ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                                                                    : 'border-white/10 bg-[#050807] text-slate-400 hover:text-white'
                                                                    }`}
                                                            >
                                                                {os}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            <ul className="mt-5 space-y-2 text-xs text-slate-200 sm:text-sm">
                                                {currentProduct.highlights.map((h) => (
                                                    <li key={h} className="flex items-start gap-2.5">
                                                        <span className="font-mono font-bold text-[#A3E635]">—</span>
                                                        <span>{h}</span>
                                                    </li>
                                                ))}
                                            </ul>

                                            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-slate-300">
                                                <Zap className="h-3.5 w-3.5 text-[#A3E635]" />
                                                <span>
                                                    Entrega: <strong className="text-white">{currentProduct.deliveryType}</strong>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                                            <div>
                                                <div className="flex items-baseline gap-2">
                                                    <span className="font-mono text-3xl font-extrabold text-white">
                                                        ${currentProduct.priceUsd} USD
                                                    </span>
                                                    {currentProduct.compareAtUsd && (
                                                        <span className="font-mono text-sm text-slate-500 line-through">
                                                            ${currentProduct.compareAtUsd}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="block font-mono text-xs font-semibold text-[#A3E635]">
                                                    ≈ {formatBs(currentProduct.priceUsd, exchangeRate)} Bs (Tasa BCV)
                                                </span>
                                            </div>

                                            <motion.button
                                                whileTap={{ scale: 0.97 }}
                                                onClick={handleAddCurrentProduct}
                                                className="inline-flex items-center gap-2 rounded-full bg-[#A3E635] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/20 transition hover:brightness-105"
                                            >
                                                <ShoppingBag className="h-4 w-4" />
                                                Agregar al Carrito
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </section>

            {/* SECCIÓN 03 · PROCESO EN 3 PASOS */}
            <section id="proceso" className="border-t border-white/10 bg-[#0A1513]/40 py-20">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="mb-10">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            03 · FLUJO RÁPIDO Y SEGURO
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                            De tu carrito a tu PC en minutos.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        {STORE_PROCESS_STEPS.map((item) => (
                            <div
                                key={item.step}
                                className="rounded-2xl border border-white/10 bg-[#050807] p-6 transition hover:border-[#A3E635]/35"
                            >
                                <span className="font-mono text-xs font-bold text-[#A3E635]">PASO {item.step}</span>
                                <h3 className="mt-2 text-lg font-bold text-white">{item.title}</h3>
                                <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECCIÓN 04 · PREGUNTAS FRECUENTES */}
            <section id="faq" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
                <div className="mb-8 text-center">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                        04 · RESOLVEMOS TUS DUDAS
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
                        Preguntas Frecuentes
                    </h2>
                </div>

                <div className="space-y-3">
                    {STORE_FAQS.map((faq, idx) => {
                        const isOpen = openFaqIdx === idx;
                        return (
                            <div
                                key={faq.q}
                                className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A1513]"
                            >
                                <button
                                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                                >
                                    <span className="text-sm font-bold text-white">{faq.q}</span>
                                    <ChevronDown
                                        className={`h-4 w-4 shrink-0 text-[#A3E635] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''
                                            }`}
                                    />
                                </button>
                                <AnimatePresence initial={false}>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                                            className="overflow-hidden"
                                        >
                                            <p className="border-t border-white/5 px-5 pb-4 pt-3 text-xs leading-relaxed text-slate-300">
                                                {faq.a}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* FOOTER CON ACCESO DISCRETO AL EQUIPO */}
            <footer className="border-t border-white/10 bg-[#050807] px-4 py-10 sm:px-6">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
                    <div className="flex items-center gap-3">
                        <TivaLogo className="h-9 w-9 rounded-lg" />
                        <div>
                            <p className="text-sm font-extrabold text-white">
                                TIVA <span className="text-[#A3E635]">DESIGN</span>
                            </p>
                            <p className="text-[11px] text-slate-400">
                                {TIVA_BRAND.handle} • {TIVA_BRAND.schedule}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <a
                            href={TIVA_BRAND.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#A3E635]"
                        >
                            Instagram
                        </a>
                        <a
                            href={`https://wa.me/${TIVA_BRAND.whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-[#A3E635]"
                        >
                            WhatsApp ({TIVA_BRAND.whatsappDisplay})
                        </a>
                        <button
                            onClick={onOpenTeamLogin}
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-400 transition hover:border-[#A3E635]/40 hover:text-white"
                        >
                            <Lock className="h-3 w-3 text-[#A3E635]" />
                            Acceso Equipo
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}