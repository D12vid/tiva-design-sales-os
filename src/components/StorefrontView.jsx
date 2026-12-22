import React, { useState, useEffect } from 'react';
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
    Package,
    Plus
} from 'lucide-react';
import { TivaLogo } from './Navbar';
import TestimonialsSection from './TestimonialsSection';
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

function ProductThumbnail({ src, alt, size = 'md' }) {
    const [failed, setFailed] = useState(false);
    const boxClass = size === 'sm' ? 'h-10 w-8' : 'h-12 w-10';

    if (!src || failed) {
        return (
            <div
                className={`flex ${boxClass} shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#050807] text-[#A3E635]/70`}
            >
                <Package className="h-4 w-4" />
            </div>
        );
    }

    return (
        <div
            className={`${boxClass} shrink-0 overflow-hidden rounded-lg border border-white/10 bg-black p-0.5`}
        >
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
            <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black p-3 sm:h-60 sm:p-4">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,230,53,0.12),transparent_68%)]" />
                <div className="relative flex items-center justify-center">
                    <img
                        src={product.bundleImages[0]}
                        alt={product.name}
                        className="relative z-10 -mr-5 h-36 w-auto -rotate-3 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition duration-500 hover:scale-105 sm:-mr-6 sm:h-48"
                    />
                    <img
                        src={product.bundleImages[1]}
                        alt={product.name}
                        className="relative z-20 h-36 w-auto rotate-3 object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition duration-500 hover:scale-105 sm:h-48"
                    />
                </div>
            </div>
        );
    }

    if (!product.image || failedSingle) {
        return null;
    }

    return (
        <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black p-3 sm:h-60 sm:p-4">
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

function MetaAdsBanner() {
    const [failed, setFailed] = useState(false);
    if (failed) return null;

    return (
        <div className="relative mt-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black p-3 sm:h-52">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(163,230,53,0.12),transparent_68%)]" />
            <img
                src="/images/meta-ads.jpg"
                alt="Planes de Publicidad Meta Ads — Tiva Design"
                onError={() => setFailed(true)}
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
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative overflow-hidden rounded-2xl border border-[#A3E635]/30 bg-black shadow-[0_20px_60px_-15px_rgba(163,230,53,0.28)] sm:rounded-3xl"
                >
                    <img
                        src={TIVA_BRAND.heroImage}
                        alt="Tiva Design — Soluciones Digitales"
                        onError={() => setHeroImgFailed(true)}
                        className="max-h-56 w-full object-cover sm:max-h-80 lg:max-h-none"
                    />
                </motion.div>
            </div>
        );
    }

    return (
        <div className="relative mx-auto flex w-full max-w-md flex-col items-center">
            <div className="pointer-events-none absolute -inset-4 rounded-full bg-[#A3E635]/10 blur-3xl" />

            <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-full overflow-hidden rounded-2xl border border-[#A3E635]/30 bg-black p-3.5 shadow-[0_20px_60px_-15px_rgba(163,230,53,0.25)] sm:rounded-3xl sm:p-5"
            >
                <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-rose-500/70 sm:h-2.5 sm:w-2.5" />
                        <span className="h-2 w-2 rounded-full bg-amber-400/70 sm:h-2.5 sm:w-2.5" />
                        <span className="h-2 w-2 rounded-full bg-[#A3E635] sm:h-2.5 sm:w-2.5" />
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 sm:text-[10px]">
                        CATÁLOGO 2027 · EN STOCK
                    </span>
                </div>

                {/* Móvil: 4 mini-cajas en fila. PC: vitrina 2x2 */}
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3">
                    {[
                        { src: '/images/adobe-2027.jpg', label: 'Adobe', full: 'Adobe 2027' },
                        { src: '/images/office-pro.jpg', label: 'Office', full: 'Office Pro' },
                        { src: '/images/autodesk-2027.jpg', label: 'Autodesk', full: 'Autodesk 2027' },
                        { src: '/images/coreldraw-2027.jpg', label: 'Corel', full: 'CorelDRAW 2027' }
                    ].map((box) => (
                        <div
                            key={box.label}
                            className="flex flex-col items-center rounded-xl border border-white/10 bg-[#050807] p-1.5 sm:rounded-2xl sm:p-2.5"
                        >
                            <img
                                src={box.src}
                                alt={box.full}
                                className="h-14 w-auto object-contain transition duration-300 hover:scale-105 sm:h-28"
                            />
                            <span className="mt-1 font-mono text-[9px] font-semibold text-slate-300 sm:hidden">
                                {box.label}
                            </span>
                            <span className="mt-1.5 hidden font-mono text-[10px] font-semibold text-slate-300 sm:block">
                                {box.full}
                            </span>
                        </div>
                    ))}
                </div>
            </motion.div>

            <div className="mt-3 hidden flex-wrap justify-center gap-2.5 sm:flex">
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
    cartTotalUsd = 0,
    onOpenCart,
    onAddToCart,
    onBuyNow,
    onOpenTeamLogin
}) {
    const [activeCategory, setActiveCategory] = useState('software');
    const [selectedProductId, setSelectedProductId] = useState('adobe-2027');
    const [selectedOs, setSelectedOs] = useState('Windows');
    const [selectedAdsPlan, setSelectedAdsPlan] = useState(META_ADS_PLANS[3]);
    const [openFaqIdx, setOpenFaqIdx] = useState(0);
    const [addedToast, setAddedToast] = useState('');
    const [refreshingBcv, setRefreshingBcv] = useState(false);

    // Deep Links para anuncios de Meta Ads (ej: /?p=adobe, /?p=office, /?p=ads-7)
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const rawParam = (params.get('p') || params.get('producto') || '').toLowerCase().trim();
        if (!rawParam) return;

        const productAliases = {
            adobe: 'adobe-2027',
            'adobe-2027': 'adobe-2027',
            office: 'office-pro',
            'office-pro': 'office-pro',
            autodesk: 'autodesk-2027',
            'autodesk-2027': 'autodesk-2027',
            corel: 'corel-2027',
            coreldraw: 'corel-2027',
            'corel-2027': 'corel-2027',
            capcut: 'capcut-pro',
            'capcut-pro': 'capcut-pro',
            combos: 'combo-creativo',
            'combo-creativo': 'combo-creativo',
            'combo-arquitectura': 'combo-arquitectura',
            'combo-oficina': 'combo-oficina',
            diseno: 'flyer-individual',
            flyer: 'flyer-individual',
            'pack-emprendedor': 'pack-emprendedor',
            'pack-marca': 'pack-marca',
            identidad: 'identidad-reels'
        };

        const adsMatch = rawParam.match(/^ads(?:-?(\d)d?)?$/);
        if (adsMatch) {
            setActiveCategory('ads');
            if (adsMatch[1]) {
                const matchedPlan = META_ADS_PLANS.find((pl) => pl.days === Number(adsMatch[1]));
                if (matchedPlan) setSelectedAdsPlan(matchedPlan);
            }
            setTimeout(() => {
                document.getElementById('soluciones')?.scrollIntoView({ behavior: 'smooth' });
            }, 220);
            return;
        }

        const targetId = productAliases[rawParam];
        if (targetId) {
            const found = STORE_PRODUCTS.find((prod) => prod.id === targetId);
            if (found) {
                setActiveCategory(found.category);
                setSelectedProductId(found.id);
                setSelectedOs(found.osOptions?.[0] || '');
                setTimeout(() => {
                    document.getElementById('soluciones')?.scrollIntoView({ behavior: 'smooth' });
                }, 220);
            }
        }
    }, []);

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

    const getCurrentProductOs = () =>
        currentProduct?.osOptions?.length > 0 ? selectedOs || currentProduct.osOptions[0] : '';

    const handleAddCurrentProduct = () => {
        if (!currentProduct) return;
        onAddToCart(currentProduct, getCurrentProductOs());
        triggerToast(`${currentProduct.shortName} agregado al carrito`);
    };

    const handleBuyCurrentProduct = () => {
        if (!currentProduct) return;
        if (onBuyNow) {
            onBuyNow(currentProduct, getCurrentProductOs());
        } else {
            onAddToCart(currentProduct, getCurrentProductOs());
            onOpenCart();
        }
    };

    const buildAdsCartItem = () => ({
        id: selectedAdsPlan.id,
        name: `Plan Meta Ads (${selectedAdsPlan.days} Días)`,
        shortName: `Meta Ads ${selectedAdsPlan.days}D`,
        priceUsd: selectedAdsPlan.priceUsd,
        category: 'ads'
    });

    const handleAddAdsPlan = () => {
        onAddToCart(buildAdsCartItem(), selectedAdsPlan.reach);
        triggerToast(`Plan Meta Ads (${selectedAdsPlan.days} días) agregado`);
    };

    const handleBuyAdsPlan = () => {
        if (onBuyNow) {
            onBuyNow(buildAdsCartItem(), selectedAdsPlan.reach);
        } else {
            onAddToCart(buildAdsCartItem(), selectedAdsPlan.reach);
            onOpenCart();
        }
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
                        initial={{ opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 12, scale: 0.96 }}
                        className={`fixed right-4 z-40 flex items-center gap-2.5 rounded-xl border border-[#A3E635]/40 bg-[#0A1513] px-4 py-3 text-xs font-semibold text-white shadow-2xl shadow-black/60 sm:right-6 ${cartCount > 0 ? 'bottom-20 md:bottom-6' : 'bottom-6'
                            }`}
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
            <div className="fixed left-0 right-0 top-3 z-40 px-3 sm:top-4 sm:px-4">
                <nav className="tiva-glass mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-full px-3 py-2 shadow-2xl shadow-black/60 sm:gap-3 sm:px-5">
                    <a href="#inicio" className="flex items-center gap-2 sm:gap-2.5">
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
                            { href: '#resenas', label: 'Clientes' },
                            { href: '#faq', label: 'FAQ' }
                        ].map((link) => (
                            <a
                                key={link.href}
                                href={link.href}
                                className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-1.5 sm:gap-2">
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
                            className="relative flex items-center gap-1.5 rounded-full bg-[#A3E635] px-3 py-1.5 text-xs font-extrabold text-[#050807] shadow-md shadow-[#A3E635]/20 transition hover:brightness-105 sm:px-3.5"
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
                className="relative flex flex-col justify-between overflow-hidden px-4 pb-8 pt-24 sm:px-6 lg:min-h-[90vh] lg:pb-10 lg:pt-32"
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
                    <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#050807] to-transparent" />
                </div>

                <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: SMOOTH_EASE }}
                        className="lg:col-span-6"
                    >
                        <div className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A3E635] sm:text-xs">
                            <span className="h-[1px] w-6 bg-[#A3E635]" />
                            01 · TIVA DESIGN 2027
                        </div>

                        <h1 className="mt-3.5 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:mt-5 sm:text-5xl lg:text-6xl">
                            Tu estudio digital de{' '}
                            <span className="bg-gradient-to-r from-[#A3E635] to-emerald-300 bg-clip-text text-transparent">
                                software y diseño.
                            </span>
                        </h1>

                        <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-base">
                            Programas de pago único (Adobe, Office, Autodesk, CorelDRAW y CapCut), diseño gráfico
                            y Meta Ads. Cotiza en vivo a tasa BCV y pide en segundos.
                        </p>

                        {/* Badge BCV compacto en móvil */}
                        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#A3E635]/25 bg-[#0A1513] px-3 py-1 font-mono text-[11px] text-slate-300 sm:hidden">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
                            Tasa BCV:{' '}
                            <strong className="text-[#A3E635]">{Number(exchangeRate).toFixed(2)} Bs/$</strong>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:mt-8 sm:gap-3">
                            <motion.a
                                whileTap={{ scale: 0.97 }}
                                href="#soluciones"
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#A3E635] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/25 transition hover:brightness-105 sm:flex-none sm:px-6"
                            >
                                Ver Soluciones
                                <ArrowRight className="h-4 w-4" />
                            </motion.a>

                            <motion.a
                                whileTap={{ scale: 0.97 }}
                                href={`https://wa.me/${TIVA_BRAND.whatsappNumber}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#A3E635]/50 hover:text-[#A3E635] sm:flex-none sm:px-6"
                            >
                                <MessageCircle className="h-4 w-4" />
                                WhatsApp
                            </motion.a>
                        </div>

                        <div className="mt-6 grid max-w-lg grid-cols-3 gap-3 border-t border-white/10 pt-4 sm:mt-10 sm:gap-4 sm:pt-6">
                            <div>
                                <p className="font-mono text-sm font-extrabold text-white sm:text-lg">Pago Único</p>
                                <p className="text-[10px] text-slate-400 sm:text-[11px]">Sin mensualidades</p>
                            </div>
                            <div>
                                <p className="font-mono text-sm font-extrabold text-[#A3E635] sm:text-lg">
                                    BCV Live
                                </p>
                                <p className="text-[10px] text-slate-400 sm:text-[11px]">
                                    {bcvSource === 'api' ? 'Vía API oficial' : 'Cálculo vivo'}
                                </p>
                            </div>
                            <div>
                                <p className="font-mono text-sm font-extrabold text-white sm:text-lg">10:00 p.m.</p>
                                <p className="text-[10px] text-slate-400 sm:text-[11px]">Atención diaria</p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, ease: SMOOTH_EASE, delay: 0.08 }}
                        className="relative flex items-center justify-center lg:col-span-6"
                    >
                        <HeroVisual />
                    </motion.div>
                </div>

                {/* Barra inferior de categorías solo en PC */}
                <div className="relative z-10 mx-auto mt-10 hidden w-full max-w-6xl items-center justify-between gap-4 border-t border-white/10 pt-5 lg:flex">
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[11px] uppercase tracking-wider text-slate-300 transition hover:border-[#A3E635]/50 hover:text-white"
                    >
                        Explorar Catálogo <ChevronDown className="h-3.5 w-3.5 text-[#A3E635]" />
                    </a>
                </div>
            </section>

            {/* SECCIÓN 02 · EXPLORADOR INTERACTIVO DE SOLUCIONES */}
            <section
                id="soluciones"
                className="relative mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6 lg:py-20"
            >
                <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end lg:mb-10">
                    <div>
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            02 · CATÁLOGO INTERACTIVO
                        </span>
                        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                            Elige tu solución y arma tu pedido.
                        </h2>
                    </div>

                    {/* Móvil: grilla 2x2. PC: fila horizontal */}
                    <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0A1513] p-1.5 sm:flex sm:flex-wrap">
                        {STORE_CATEGORIES.map((cat) => {
                            const active = activeCategory === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => handleSelectCategory(cat.id)}
                                    className={`relative rounded-xl px-3 py-2 text-xs font-bold transition sm:px-3.5 ${active ? 'text-[#050807]' : 'text-slate-400 hover:text-white'
                                        }`}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="activeStoreCategory"
                                            transition={{ duration: 0.3, ease: SMOOTH_EASE }}
                                            className="absolute inset-0 rounded-xl bg-[#A3E635]"
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center justify-center gap-1.5">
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
                        className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6"
                    >
                        {/* Selector compacto 3x2 en móvil */}
                        <div className="grid grid-cols-3 gap-2 lg:hidden">
                            {META_ADS_PLANS.map((plan) => {
                                const isSelected = selectedAdsPlan.id === plan.id;
                                return (
                                    <button
                                        key={plan.id}
                                        onClick={() => setSelectedAdsPlan(plan)}
                                        className={`rounded-xl border p-2.5 text-center transition ${isSelected
                                            ? 'border-[#A3E635] bg-[#A3E635]/15 shadow-md shadow-[#A3E635]/10'
                                            : 'border-white/10 bg-[#0A1513]'
                                            }`}
                                    >
                                        <span className="block font-mono text-[11px] font-bold text-[#A3E635]">
                                            {plan.days} Días
                                        </span>
                                        <span className="mt-0.5 block font-mono text-sm font-extrabold text-white">
                                            ${plan.priceUsd}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Lista vertical en PC */}
                        <div className="hidden space-y-2.5 lg:col-span-5 lg:block">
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

                        {/* Tarjeta de Detalle Meta Ads */}
                        <div className="flex flex-col justify-between rounded-3xl border border-[#A3E635]/25 bg-[#0A1513] p-5 sm:p-8 lg:col-span-7">
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-400">
                                        PUBLICIDAD DIGITAL
                                    </span>
                                    <span className="rounded bg-[#A3E635] px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#050807]">
                                        META ADS
                                    </span>
                                </div>

                                <MetaAdsBanner />

                                <h3 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl">
                                    Campaña Optimizada — {selectedAdsPlan.days} Días
                                </h3>
                                <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                                    Impulsa tus publicaciones o campañas de mensajes en Instagram y Facebook con
                                    segmentación estratégica para atraer clientes reales a tu WhatsApp.
                                </p>

                                <div className="mt-5 rounded-2xl border border-white/10 bg-[#050807] p-4">
                                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                        Alcance estimado de campaña
                                    </span>
                                    <p className="mt-1 flex items-center gap-2 text-lg font-extrabold text-[#A3E635]">
                                        <TrendingUp className="h-5 w-5" />
                                        {selectedAdsPlan.reach}
                                    </p>
                                </div>

                                <ul className="mt-5 space-y-2 text-xs text-slate-200 sm:text-sm">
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

                            <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <span className="font-mono text-3xl font-extrabold text-white">
                                        ${selectedAdsPlan.priceUsd} USD
                                    </span>
                                    <span className="block font-mono text-xs font-semibold text-[#A3E635]">
                                        ≈ {formatBs(selectedAdsPlan.priceUsd, exchangeRate)} Bs (Tasa BCV)
                                    </span>
                                </div>

                                <div className="flex w-full gap-2 sm:w-auto">
                                    <motion.button
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleAddAdsPlan}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-white transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Carrito
                                    </motion.button>
                                    <motion.button
                                        whileTap={{ scale: 0.97 }}
                                        onClick={handleBuyAdsPlan}
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#A3E635] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/20 hover:brightness-105 sm:flex-none"
                                    >
                                        Comprar ahora
                                        <ArrowRight className="h-4 w-4" />
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
                        {/* MÓVIL: Barra horizontal deslizable compacta */}
                        <div className="lg:hidden">
                            <div className="mb-2 flex items-center justify-between">
                                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                    Desliza y elige un producto ({categoryProducts.length})
                                </span>
                                <span className="font-mono text-[10px] text-[#A3E635]">→</span>
                            </div>
                            <div className="flex gap-2.5 overflow-x-auto pb-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                                {categoryProducts.map((prod) => {
                                    const isSelected = currentProduct?.id === prod.id;
                                    return (
                                        <button
                                            key={prod.id}
                                            onClick={() => handleSelectProduct(prod)}
                                            className={`flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 text-left transition ${isSelected
                                                ? 'border-[#A3E635] bg-[#0A1513] shadow-md shadow-[#A3E635]/15'
                                                : 'border-white/10 bg-[#0A1513]/50'
                                                }`}
                                        >
                                            <ProductThumbnail src={prod.image} alt={prod.shortName} size="sm" />
                                            <div>
                                                <p className="whitespace-nowrap text-xs font-bold text-white">
                                                    {prod.shortName}
                                                </p>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-mono text-xs font-extrabold text-[#A3E635]">
                                                        ${prod.priceUsd}
                                                    </span>
                                                    {prod.compareAtUsd && (
                                                        <span className="font-mono text-[10px] text-slate-500 line-through">
                                                            ${prod.compareAtUsd}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* PC: Lista vertical lateral */}
                        <div className="hidden space-y-2.5 lg:col-span-5 lg:block">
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

                        {/* Tarjeta de detalle */}
                        <div className="lg:col-span-7">
                            <AnimatePresence mode="wait">
                                {currentProduct && (
                                    <motion.div
                                        key={currentProduct.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                                        className="flex h-full flex-col justify-between rounded-3xl border border-[#A3E635]/25 bg-[#0A1513] p-5 sm:p-8"
                                    >
                                        <div>
                                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-slate-400 sm:text-[11px]">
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

                                            <ProductVisualShowcase key={currentProduct.id} product={currentProduct} />

                                            <h3 className="mt-4 text-xl font-extrabold tracking-tight text-white sm:mt-5 sm:text-3xl">
                                                {currentProduct.name}
                                            </h3>
                                            <p className="mt-1 text-xs font-semibold text-[#A3E635]">
                                                {currentProduct.tagline}
                                            </p>
                                            <p className="mt-2.5 text-xs leading-relaxed text-slate-300 sm:mt-3 sm:text-sm">
                                                {currentProduct.description}
                                            </p>

                                            {currentProduct.osOptions?.length > 0 && (
                                                <div className="mt-4 sm:mt-5">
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

                                            <ul className="mt-4 space-y-2 text-xs text-slate-200 sm:mt-5 sm:text-sm">
                                                {currentProduct.highlights.map((h) => (
                                                    <li key={h} className="flex items-start gap-2.5">
                                                        <span className="font-mono font-bold text-[#A3E635]">—</span>
                                                        <span>{h}</span>
                                                    </li>
                                                ))}
                                            </ul>

                                            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-slate-300 sm:mt-5">
                                                <Zap className="h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                                                <span>
                                                    Entrega: <strong className="text-white">{currentProduct.deliveryType}</strong>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between">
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

                                            <div className="flex w-full gap-2 sm:w-auto">
                                                <motion.button
                                                    whileTap={{ scale: 0.97 }}
                                                    onClick={handleAddCurrentProduct}
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-3 text-xs font-bold text-white transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    Carrito
                                                </motion.button>
                                                <motion.button
                                                    whileTap={{ scale: 0.97 }}
                                                    onClick={handleBuyCurrentProduct}
                                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#A3E635] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-[#050807] shadow-lg shadow-[#A3E635]/20 transition hover:brightness-105 sm:flex-none"
                                                >
                                                    Comprar ahora
                                                    <ArrowRight className="h-4 w-4" />
                                                </motion.button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                )}
            </section>

            {/* SECCIÓN 03 · PROCESO EN 3 PASOS */}
            <section
                id="proceso"
                className="scroll-mt-24 border-t border-white/10 bg-[#0A1513]/40 py-14 sm:py-20"
            >
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="mb-8 sm:mb-10">
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            03 · FLUJO RÁPIDO Y SEGURO
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            De tu carrito a tu PC en minutos.
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                        {STORE_PROCESS_STEPS.map((item) => (
                            <div
                                key={item.step}
                                className="rounded-2xl border border-white/10 bg-[#050807] p-5 transition hover:border-[#A3E635]/35 sm:p-6"
                            >
                                <span className="font-mono text-xs font-bold text-[#A3E635]">PASO {item.step}</span>
                                <h3 className="mt-2 text-base font-bold text-white sm:text-lg">{item.title}</h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECCIÓN 04 · CLIENTES VERIFICADOS */}
            <TestimonialsSection />

            {/* SECCIÓN 05 · PREGUNTAS FRECUENTES */}
            <section id="faq" className="mx-auto max-w-4xl scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20">
                <div className="mb-8 text-center">
                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                        05 · RESOLVEMOS TUS DUDAS
                    </span>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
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
            <footer
                className={`border-t border-white/10 bg-[#050807] px-4 pt-10 sm:px-6 ${cartCount > 0 ? 'pb-24 md:pb-10' : 'pb-10'
                    }`}
            >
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

                    <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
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

            {/* BARRA FIJA INFERIOR EN MÓVIL */}
            <AnimatePresence>
                {cartCount > 0 && (
                    <motion.div
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                        className="fixed bottom-3 left-3 right-3 z-40 md:hidden"
                    >
                        <div className="tiva-glass flex items-center justify-between gap-3 rounded-2xl border-[#A3E635]/35 px-4 py-3 shadow-2xl shadow-black/80">
                            <div>
                                <span className="block font-mono text-[10px] uppercase text-slate-400">
                                    {cartCount} {cartCount === 1 ? 'producto' : 'productos'} · Total
                                </span>
                                <div className="flex items-baseline gap-2">
                                    <strong className="font-mono text-sm font-extrabold text-white">
                                        ${Number(cartTotalUsd).toFixed(2)} USD
                                    </strong>
                                    <span className="font-mono text-[11px] font-semibold text-[#A3E635]">
                                        {formatBs(cartTotalUsd, exchangeRate)} Bs
                                    </span>
                                </div>
                            </div>

                            <button
                                onClick={onOpenCart}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#A3E635] px-4 py-2.5 text-xs font-extrabold text-[#050807] shadow-lg shadow-[#A3E635]/20"
                            >
                                Finalizar
                                <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}