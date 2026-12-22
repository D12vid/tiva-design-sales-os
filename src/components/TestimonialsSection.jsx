import React from 'react';
import { motion } from 'framer-motion';
import { Star, BadgeCheck, Instagram, ArrowUpRight } from 'lucide-react';
import {
    STORE_TESTIMONIALS,
    STORE_TRUST_METRICS,
    TIVA_BRAND
} from '../data/storeCatalog';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

export default function TestimonialsSection() {
    return (
        <section
            id="resenas"
            className="scroll-mt-24 border-t border-white/10 bg-[#050807] py-14 sm:py-20"
        >
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                {/* Encabezado + Enlace a destacadas de Instagram */}
                <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                        <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                            04 · CLIENTES VERIFICADOS
                        </span>
                        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                            Respaldados por clientes reales en toda Venezuela.
                        </h2>
                    </div>

                    <a
                        href={TIVA_BRAND.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-[#0A1513] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#A3E635]/50 hover:text-[#A3E635]"
                    >
                        <Instagram className="h-3.5 w-3.5 text-[#A3E635]" />
                        Ver más entregas en {TIVA_BRAND.handle}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                </div>

                {/* Barra de métricas de confianza */}
                <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {STORE_TRUST_METRICS.map((metric) => (
                        <div
                            key={metric.label}
                            className="rounded-2xl border border-white/10 bg-[#0A1513] px-4 py-3.5 text-center"
                        >
                            <p className="font-mono text-xl font-extrabold text-[#A3E635] sm:text-2xl">
                                {metric.value}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-400">{metric.label}</p>
                        </div>
                    ))}
                </div>

                {/* Indicador móvil */}
                <div className="mb-2 flex items-center justify-between md:hidden">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        Desliza para leer reseñas
                    </span>
                    <span className="font-mono text-[10px] text-[#A3E635]">→</span>
                </div>

                {/* Tarjetas: deslizable horizontal en móvil, 3 columnas en PC */}
                <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
                    {STORE_TESTIMONIALS.map((item, idx) => (
                        <motion.article
                            key={item.id}
                            initial={{ opacity: 0, y: 14 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.4, delay: idx * 0.08, ease: SMOOTH_EASE }}
                            className="flex w-[84%] shrink-0 snap-start flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1513] p-5 transition hover:border-[#A3E635]/35 md:w-auto"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-0.5 text-[#A3E635]">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="h-3.5 w-3.5 fill-[#A3E635]" />
                                        ))}
                                    </div>
                                    <span className="inline-flex items-center gap-1 rounded-full border border-[#A3E635]/25 bg-[#050807] px-2 py-0.5 font-mono text-[9px] font-semibold text-[#A3E635]">
                                        <BadgeCheck className="h-3 w-3" />
                                        Verificado
                                    </span>
                                </div>

                                <p className="mt-4 text-xs leading-relaxed text-slate-200 sm:text-sm">
                                    “{item.quote}”
                                </p>
                            </div>

                            <div className="mt-5 border-t border-white/10 pt-3.5">
                                <p className="text-xs font-bold text-white">{item.name}</p>
                                <p className="mt-0.5 font-mono text-[10px] text-[#A3E635]">{item.service}</p>
                            </div>
                        </motion.article>
                    ))}
                </div>
            </div>
        </section>
    );
}