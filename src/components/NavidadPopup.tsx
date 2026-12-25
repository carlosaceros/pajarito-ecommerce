/**
 * Pop-up de Feliz Navidad en la portada — visible SOLO desde el 24-dic-2026 hasta el sábado
 * 26-dic-2026 6:00 a.m. (America/Bogota). Fuera de ese rango no monta nada en el DOM (el `if` sale
 * antes del JSX, no solo lo oculta con CSS). La imagen ya trae el saludo y el logo dibujados, así que
 * el pop-up es solo la imagen + botón de cerrar. Cerrado se recuerda en localStorage (no vuelve a
 * salir en esta sesión del navegador aunque recargue la página).
 */
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';

// Bogotá es UTC-5 todo el año (sin horario de verano): los límites se fijan en UTC directamente.
const INICIO_MS = Date.parse('2026-12-24T05:00:00.000Z'); // 2026-12-24 00:00 Bogotá
const FIN_MS = Date.parse('2026-12-26T11:00:00.000Z'); // 2026-12-26 06:00 Bogotá (sábado)
const LOCALSTORAGE_KEY = 'pj_navidad2026_popup_cerrado';

/** Exportado para poder probarlo sin tocar el reloj del sistema. */
export function dentroDeVentanaNavidad(ahoraMs: number): boolean {
    return ahoraMs >= INICIO_MS && ahoraMs < FIN_MS;
}

export default function NavidadPopup() {
    const [mostrar, setMostrar] = useState(false);

    useEffect(() => {
        const yaLoCerro = (() => {
            try { return localStorage.getItem(LOCALSTORAGE_KEY) === '1'; } catch { return false; }
        })();
        const evaluar = () => setMostrar(dentroDeVentanaNavidad(Date.now()) && !yaLoCerro);
        evaluar();
        // Si alguien deja la pestaña abierta cruzando el sábado 6 a.m., el pop-up se retira solo.
        const id = setInterval(evaluar, 60_000);
        return () => clearInterval(id);
    }, []);

    const cerrar = () => {
        try { localStorage.setItem(LOCALSTORAGE_KEY, '1'); } catch { /* localStorage no disponible: igual se cierra para esta sesión */ }
        setMostrar(false);
    };

    // Fuera de la ventana (o ya cerrado) no se monta nada en el DOM — nunca solo CSS oculto.
    if (!mostrar) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm"
                    onClick={cerrar}
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.85, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: 20 }}
                    transition={{ type: 'spring', damping: 22, stiffness: 300 }}
                    className="relative w-full max-w-xl rounded-[2rem] overflow-hidden shadow-2xl bg-white"
                >
                    <motion.button
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={cerrar}
                        aria-label="Cerrar"
                        className="absolute top-3 right-3 z-10 bg-white/90 hover:bg-white rounded-full p-1.5 shadow-lg transition-colors"
                    >
                        <X size={20} className="text-gray-700" />
                    </motion.button>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/navidad/feliz-navidad-pajarito.jpg"
                        alt="¡Feliz Navidad! Que en tu hogar la alegría rinda más. — Pajarito"
                        className="w-full h-auto block"
                        fetchPriority="high"
                        decoding="async"
                    />
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
