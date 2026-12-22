import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Trash2,
    Plus,
    Minus,
    Copy,
    Check,
    Send,
    ShoppingBag,
    Sparkles,
    CheckCircle2,
    ExternalLink,
    ClipboardCheck,
    Monitor
} from 'lucide-react';
import { PAYMENT_INFO, TIVA_BRAND, STORE_PRODUCTS } from '../data/storeCatalog';
import { formatBs } from '../lib/bcvApi';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];
const CUSTOMER_CACHE_KEY = 'tiva_customer_draft_v1';

export default function CartDrawer({
    isOpen,
    onClose,
    cart,
    exchangeRate,
    onUpdateQty,
    onRemoveItem,
    onAddQuickItem,
    onClearCart,
    onSubmitOrder
}) {
    const [clientName, setClientName] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(CUSTOMER_CACHE_KEY) || '{}').name || '';
        } catch {
            return '';
        }
    });
    const [clientEmail, setClientEmail] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(CUSTOMER_CACHE_KEY) || '{}').email || '';
        } catch {
            return '';
        }
    });
    const [paymentMethod, setPaymentMethod] = useState('Pago Móvil');
    const [copiedKey, setCopiedKey] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [submittedOrder, setSubmittedOrder] = useState(null);

    useEffect(() => {
        try {
            localStorage.setItem(
                CUSTOMER_CACHE_KEY,
                JSON.stringify({ name: clientName, email: clientEmail })
            );
        } catch {
            // Ignorar si storage está deshabilitado
        }
    }, [clientName, clientEmail]);

    const totalUsd = cart.reduce((acc, item) => acc + Number(item.priceUsd) * item.qty, 0);
    const totalBsNum = Number((totalUsd * Number(exchangeRate || 1000)).toFixed(2));
    const totalBsFormatted = formatBs(totalUsd, exchangeRate);

    // Mostrar campo Gmail solo cuando hay software/combos con entrega por Google Drive
    const needsDriveEmail = cart.some((item) => {
        const prod = STORE_PRODUCTS.find((p) => p.id === item.productId);
        if (!prod) return false;
        return (prod.category === 'software' || prod.category === 'combos') && item.productId !== 'office-pro';
    });

    const hasRemoteOffice = cart.some(
        (item) => item.productId === 'office-pro' || item.productId === 'combo-oficina'
    );

    const hasAdobe = cart.some((i) => i.productId === 'adobe-2027');
    const hasCapcut = cart.some((i) => i.productId === 'capcut-pro');
    const capcutProduct = STORE_PRODUCTS.find((p) => p.id === 'capcut-pro');
    const showUpsell = hasAdobe && !hasCapcut && capcutProduct;

    const fullPagoMovilText =
        `Pago Móvil — Tiva Design\n` +
        `Banco: ${PAYMENT_INFO.pagoMovil.bank}\n` +
        `Teléfono: ${PAYMENT_INFO.pagoMovil.phone}\n` +
        `Cédula: ${PAYMENT_INFO.pagoMovil.idNumber}\n` +
        `Monto: ${totalBsFormatted} Bs`;

    const handleCopy = (key, text) => {
        navigator.clipboard?.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(''), 1800);
    };

    const buildWhatsAppUrl = (orderCode) => {
        const itemsLines = cart
            .map((item) => {
                const osTag = item.os ? ` (${item.os})` : '';
                const lineUsd = (item.priceUsd * item.qty).toFixed(2);
                return `• ${item.qty}x *${item.name}*${osTag} — $${lineUsd} USD`;
            })
            .join('\n');

        const emailLine =
            needsDriveEmail && clientEmail.trim() ? `📧 *Correo Gmail:* ${clientEmail.trim()}\n` : '';

        const msg =
            `¡Hola *Tiva Design*! 👋 Quiero confirmar mi pedido desde la Tienda Web:\n\n` +
            `🧾 *Código:* ${orderCode}\n` +
            `👤 *Cliente:* ${clientName.trim()}\n` +
            emailLine +
            `💳 *Método de pago:* ${paymentMethod}\n\n` +
            `📦 *Detalle del pedido:*\n${itemsLines}\n\n` +
            `💵 *Total USD:* $${totalUsd.toFixed(2)} USD\n` +
            `🇻🇪 *Total Bs (Tasa BCV ${Number(exchangeRate).toFixed(2)}):* ${totalBsFormatted} Bs\n\n` +
            `Envío mi comprobante de pago por aquí para coordinar la entrega 🚀`;

        return `https://wa.me/${TIVA_BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return;
        if (!clientName.trim()) {
            setFormError('Escribe tu nombre para generar el pedido.');
            return;
        }

        setFormError('');
        setSubmitting(true);

        const orderCode = `TIVA-${Math.floor(1000 + Math.random() * 9000)}`;
        const primaryOs = cart.find((i) => i.os)?.os || 'Windows';
        const summaryProduct =
            cart.length === 1
                ? cart[0].shortName || cart[0].name
                : cart.map((i) => `${i.qty}x ${i.shortName || i.name}`).join(' + ');

        const payload = {
            order_code: orderCode,
            client_name: clientName.trim(),
            client_email: needsDriveEmail && clientEmail.trim() ? clientEmail.trim() : null,
            os_platform: primaryOs,
            items: cart,
            summary_product: summaryProduct,
            total_usd: Number(totalUsd.toFixed(2)),
            exchange_rate: Number(exchangeRate),
            total_bs: totalBsNum,
            payment_method: paymentMethod,
            channel: 'Tienda Web',
            status: 'pending'
        };

        try {
            await Promise.race([
                onSubmitOrder(payload),
                new Promise((resolve) => setTimeout(resolve, 1200))
            ]);
        } catch (err) {
            console.warn('No se pudo registrar pedido pendiente, abriendo WhatsApp:', err);
        }

        const waUrl = buildWhatsAppUrl(orderCode);
        setSubmittedOrder({ orderCode, waUrl });
        setSubmitting(false);

        // Compatible con navegadores internos de Instagram y Facebook
        const popup = window.open(waUrl, '_blank', 'noopener,noreferrer');
        if (!popup) {
            window.location.href = waUrl;
        }
    };

    const handleResetAfterOrder = () => {
        setSubmittedOrder(null);
        onClearCart();
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
                    />

                    <motion.aside
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#A3E635]/20 bg-[#050807] shadow-2xl"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#A3E635]/30 bg-[#083335] text-[#A3E635]">
                                    <ShoppingBag className="h-4 w-4" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-bold text-white">Tu Pedido</h2>
                                    <p className="font-mono text-[11px] text-slate-400">
                                        BCV Live: {Number(exchangeRate).toFixed(2)} Bs/$
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="rounded-lg border border-white/10 p-1.5 text-slate-400 transition hover:border-[#A3E635]/40 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                            {submittedOrder ? (
                                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#A3E635]/30 bg-[#0A1513] p-6 text-center">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#A3E635]/15 text-[#A3E635]">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                    <span className="mt-3 font-mono text-xs font-bold tracking-wider text-[#A3E635]">
                                        ORDEN {submittedOrder.orderCode} REGISTRADA
                                    </span>
                                    <h3 className="mt-1 text-base font-bold text-white">
                                        ¡Tu pedido está listo en WhatsApp!
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                                        Si WhatsApp no se abrió automáticamente, pulsa el botón de abajo y envía tu
                                        comprobante para activar tu entrega inmediata.
                                    </p>
                                    <div className="mt-5 flex w-full flex-col gap-2">
                                        <a
                                            href={submittedOrder.waUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center justify-center gap-2 rounded-xl bg-[#A3E635] px-4 py-2.5 text-xs font-extrabold text-[#050807] transition hover:brightness-105"
                                        >
                                            <ExternalLink className="h-4 w-4" />
                                            Abrir WhatsApp con mi pedido
                                        </a>
                                        <button
                                            onClick={handleResetAfterOrder}
                                            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                                        >
                                            Finalizar y vaciar carrito
                                        </button>
                                    </div>
                                </div>
                            ) : cart.length === 0 ? (
                                <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0A1513]/50 p-6 text-center">
                                    <ShoppingBag className="h-8 w-8 text-slate-600" />
                                    <p className="mt-3 text-sm font-semibold text-white">Tu carrito está vacío</p>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Agrega software, combos, diseños o un plan de Meta Ads para cotizar al instante.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Lista de productos */}
                                    <div className="space-y-2.5">
                                        {cart.map((item) => (
                                            <div
                                                key={item.cartKey}
                                                className="rounded-xl border border-white/10 bg-[#0A1513] p-3.5"
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <p className="text-xs font-bold text-white">{item.name}</p>
                                                        {item.os && (
                                                            <span className="mt-1 inline-block rounded bg-[#083335] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#A3E635]">
                                                                {item.os}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => onRemoveItem(item.cartKey)}
                                                        className="text-slate-500 transition hover:text-rose-400"
                                                        title="Quitar"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <div className="mt-3 flex items-center justify-between">
                                                    <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#050807] p-0.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => onUpdateQty(item.cartKey, item.qty - 1)}
                                                            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                                                        >
                                                            <Minus className="h-3 w-3" />
                                                        </button>
                                                        <span className="w-6 text-center font-mono text-xs font-bold text-white">
                                                            {item.qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => onUpdateQty(item.cartKey, item.qty + 1)}
                                                            className="rounded p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                                                        >
                                                            <Plus className="h-3 w-3" />
                                                        </button>
                                                    </div>

                                                    <div className="text-right">
                                                        <p className="font-mono text-xs font-bold text-[#A3E635]">
                                                            ${(item.priceUsd * item.qty).toFixed(2)} USD
                                                        </p>
                                                        <p className="font-mono text-[10px] text-slate-400">
                                                            {formatBs(item.priceUsd * item.qty, exchangeRate)} Bs
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Upsell inteligente */}
                                    {showUpsell && (
                                        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#A3E635]/30 bg-[#083335]/40 p-3">
                                            <div>
                                                <p className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-[#A3E635]">
                                                    <Sparkles className="h-3 w-3" /> Complemento recomendado
                                                </p>
                                                <p className="mt-0.5 text-xs font-semibold text-white">
                                                    Agrega CapCut Pro PC por solo $4 USD
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => onAddQuickItem(capcutProduct, 'Windows')}
                                                className="shrink-0 rounded-lg bg-[#A3E635] px-2.5 py-1.5 text-[11px] font-extrabold text-[#050807] hover:brightness-105"
                                            >
                                                + Sumar
                                            </button>
                                        </div>
                                    )}

                                    {/* Formulario rápido */}
                                    <form id="tiva-checkout-form" onSubmit={handleCheckout} className="space-y-3">
                                        <div className="space-y-3 rounded-xl border border-white/10 bg-[#0A1513] p-4">
                                            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                                                01 · Tus Datos para Entrega
                                            </p>

                                            {formError && (
                                                <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                                                    {formError}
                                                </div>
                                            )}

                                            <div>
                                                <label className="mb-1 block text-[11px] text-slate-400">
                                                    Nombre y Apellido *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    placeholder="Ej. Carlos Mendoza"
                                                    value={clientName}
                                                    onChange={(e) => setClientName(e.target.value)}
                                                    className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-[#A3E635] focus:outline-none"
                                                />
                                            </div>

                                            {needsDriveEmail && (
                                                <div>
                                                    <label className="mb-1 block text-[11px] text-slate-400">
                                                        Correo Gmail (para enviarte el Google Drive)
                                                    </label>
                                                    <input
                                                        type="email"
                                                        placeholder="tucorreo@gmail.com"
                                                        value={clientEmail}
                                                        onChange={(e) => setClientEmail(e.target.value)}
                                                        className="w-full rounded-xl border border-white/10 bg-[#050807] px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-[#A3E635] focus:outline-none"
                                                    />
                                                </div>
                                            )}

                                            {hasRemoteOffice && (
                                                <div className="flex items-start gap-2 rounded-lg border border-[#A3E635]/20 bg-[#050807] p-2.5 text-[11px] text-slate-300">
                                                    <Monitor className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                                                    <span>
                                                        Tu Office incluye <strong className="text-white">instalación remota vía AnyDesk</strong>. Coordinamos la conexión apenas confirmes por WhatsApp.
                                                    </span>
                                                </div>
                                            )}

                                            <div>
                                                <label className="mb-1.5 block text-[11px] text-slate-400">
                                                    Método de Pago (mismo precio sin recargos)
                                                </label>
                                                <div className="grid grid-cols-3 gap-2">
                                                    {['Pago Móvil', 'Binance', 'Zinli'].map((method) => (
                                                        <button
                                                            key={method}
                                                            type="button"
                                                            onClick={() => setPaymentMethod(method)}
                                                            className={`rounded-lg border px-2 py-2 text-xs font-bold transition ${paymentMethod === method
                                                                ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                                                                : 'border-white/10 bg-[#050807] text-slate-400 hover:text-white'
                                                                }`}
                                                        >
                                                            {method}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Datos de Pago Visibles + Copiado en 1 Toque */}
                                        <div className="space-y-2.5 rounded-xl border border-[#A3E635]/25 bg-[#0A1513] p-4">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#A3E635]">
                                                    02 · Datos Oficiales de Pago
                                                </p>
                                                {paymentMethod === 'Pago Móvil' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy('pm-all', fullPagoMovilText)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#A3E635]/35 bg-[#A3E635]/15 px-2.5 py-1 text-[10px] font-extrabold text-[#A3E635] transition hover:bg-[#A3E635]/25"
                                                    >
                                                        {copiedKey === 'pm-all' ? (
                                                            <>
                                                                <ClipboardCheck className="h-3 w-3" /> ¡Copiado!
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3 w-3" /> Copiar todo
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>

                                            {paymentMethod === 'Pago Móvil' && (
                                                <div className="space-y-1.5 rounded-lg border border-white/10 bg-[#050807] p-3 text-xs">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-slate-400">Banco:</span>
                                                        <strong className="text-white">{PAYMENT_INFO.pagoMovil.bank}</strong>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-slate-400">Teléfono:</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy('pm-phone', '04127593226')}
                                                            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#A3E635] hover:underline"
                                                        >
                                                            {PAYMENT_INFO.pagoMovil.phone}
                                                            {copiedKey === 'pm-phone' ? (
                                                                <Check className="h-3 w-3" />
                                                            ) : (
                                                                <Copy className="h-3 w-3" />
                                                            )}
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-slate-400">Cédula:</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy('pm-ci', '33255512')}
                                                            className="inline-flex items-center gap-1.5 font-mono font-bold text-white hover:text-[#A3E635]"
                                                        >
                                                            {PAYMENT_INFO.pagoMovil.idNumber}
                                                            {copiedKey === 'pm-ci' ? (
                                                                <Check className="h-3 w-3 text-[#A3E635]" />
                                                            ) : (
                                                                <Copy className="h-3 w-3 text-slate-400" />
                                                            )}
                                                        </button>
                                                    </div>
                                                    <div className="flex items-center justify-between border-t border-white/10 pt-1.5">
                                                        <span className="text-slate-400">Monto exacto:</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy('pm-bs', totalBsNum.toFixed(2))}
                                                            className="inline-flex items-center gap-1.5 font-mono font-bold text-[#A3E635]"
                                                        >
                                                            {totalBsFormatted} Bs
                                                            {copiedKey === 'pm-bs' ? (
                                                                <Check className="h-3 w-3" />
                                                            ) : (
                                                                <Copy className="h-3 w-3" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}

                                            {paymentMethod === 'Binance' && (
                                                <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#050807] p-3 text-xs">
                                                    <div>
                                                        <span className="block text-[10px] text-slate-400">Binance Pay ID</span>
                                                        <strong className="font-mono text-sm text-[#A3E635]">
                                                            {PAYMENT_INFO.binance.payId}
                                                        </strong>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy('binance', PAYMENT_INFO.binance.payId)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#A3E635]"
                                                    >
                                                        {copiedKey === 'binance' ? (
                                                            <>
                                                                <Check className="h-3.5 w-3.5" /> Copiado
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3.5 w-3.5" /> Copiar ID
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}

                                            {paymentMethod === 'Zinli' && (
                                                <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#050807] p-3 text-xs">
                                                    <div className="min-w-0">
                                                        <span className="block text-[10px] text-slate-400">Correo Zinli</span>
                                                        <strong className="block truncate font-mono text-xs text-[#A3E635]">
                                                            {PAYMENT_INFO.zinli.email}
                                                        </strong>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy('zinli', PAYMENT_INFO.zinli.email)}
                                                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#A3E635]/30 bg-[#A3E635]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#A3E635]"
                                                    >
                                                        {copiedKey === 'zinli' ? (
                                                            <>
                                                                <Check className="h-3.5 w-3.5" /> Copiado
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="h-3.5 w-3.5" /> Copiar
                                                            </>
                                                        )}
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </form>
                                </>
                            )}
                        </div>

                        {/* Footer Total & CTA */}
                        {cart.length > 0 && !submittedOrder && (
                            <div className="border-t border-white/10 bg-[#0A1513] p-5">
                                <div className="mb-3 flex items-end justify-between">
                                    <div>
                                        <span className="block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                                            Total a pagar
                                        </span>
                                        <span className="font-mono text-xl font-extrabold text-white">
                                            ${totalUsd.toFixed(2)} USD
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <span className="block font-mono text-[10px] text-slate-400">
                                            Equivalente BCV
                                        </span>
                                        <span className="font-mono text-sm font-bold text-[#A3E635]">
                                            {totalBsFormatted} Bs
                                        </span>
                                    </div>
                                </div>

                                <motion.button
                                    whileTap={{ scale: 0.98 }}
                                    type="submit"
                                    form="tiva-checkout-form"
                                    disabled={submitting}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A3E635] px-4 py-3 text-xs font-extrabold text-[#050807] shadow-lg shadow-[#A3E635]/20 transition hover:brightness-105 disabled:opacity-60"
                                >
                                    <Send className="h-4 w-4" />
                                    {submitting ? 'Generando orden...' : 'Enviar pedido por WhatsApp'}
                                </motion.button>
                            </div>
                        )}
                    </motion.aside>
                </>
            )}
        </AnimatePresence>
    );
}