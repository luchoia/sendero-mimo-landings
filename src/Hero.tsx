import { motion, useReducedMotion } from 'framer-motion'
import type { CSSProperties } from 'react'
import { irA } from './scroll'
import { IcoFlecha } from './ui'

const facil = [0.22, 1, 0.36, 1] as const
export const WHATSAPP = 'https://wa.me/?text=Hola%20Mimo%2C%20quiero%20agendar%20una%20visita%20gratis'

// Hero de una sola pieza sobre el cielo de la página: el logo gigante arriba,
// el golden delante de "mo" y el mensaje abajo a la izquierda.
export function Hero() {
  const quieto = useReducedMotion()
  const entra = (retraso: number) =>
    quieto ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: facil, delay: retraso } }

  return (
    <section
      id="hoy"
      // --f: tamaño del logo. Llena el ancho, pero deja sitio al perro y al mensaje en la primera pantalla
      style={{ '--f': 'clamp(120px, min(calc(38vw - 16px), calc((100svh - 300px) * 0.62)), 760px)' } as CSSProperties}
      className="relative flex min-h-svh flex-col overflow-hidden px-5 pt-[96px] sm:px-8"
    >
      {/* logo gigante: la pelota de tenis es el punto de la i */}
      <div aria-hidden className="flex justify-center">
        <span className="flex font-display text-[length:var(--f)] font-bold leading-[0.8] tracking-[-0.05em] text-orquidea">
          {['m', 'ı', 'm', 'o'].map((l, i) => (
            <span key={i} className="relative inline-block">
              <span className="inline-block overflow-hidden pt-[0.12em]">
                <motion.span
                  className="inline-block"
                  initial={quieto ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, ease: facil, delay: 0.1 + i * 0.06 }}
                >
                  {l}
                </motion.span>
              </span>
              {l === 'ı' && <span className="pelota" />}
            </span>
          ))}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-end gap-10">
        {/* mensaje */}
        <div className="relative z-20 max-w-[30rem] pt-8 lg:pb-16 lg:pt-0">
          <motion.h1 {...entra(0.45)} className="display text-[clamp(44px,5vw,80px)] text-tinta">
            Lo mimamos.<br />Tú lo ves.
          </motion.h1>
          <motion.p {...entra(0.51)} className="mt-5 max-w-[34ch] text-[18px] leading-[1.55] text-gris">
            Suites, spa, paseos y veterinaria en un solo lugar. Lo ves en vivo desde la app y te respondemos las 24 horas.
          </motion.p>
          <motion.div {...entra(0.57)} className="mt-8 flex flex-wrap items-center gap-3">
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="boton-oscuro inline-flex h-14 items-center gap-2 rounded-full px-6 text-[16px] font-medium text-white">
              Agenda una visita gratis <IcoFlecha />
            </a>
            <button onClick={() => irA('camaras')} className="boton-claro inline-flex h-14 items-center gap-2 rounded-full px-6 text-[16px] font-medium text-tinta">
              Ver las cámaras
            </button>
          </motion.div>
        </div>

        {/* el golden sube desde el borde de abajo y tapa la parte baja de "mo" (0.58em: centro de "mo") */}
        <motion.div
          initial={quieto ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: facil, delay: 0.3 }}
          className="pointer-events-none relative z-10 mx-auto w-[min(84vw,420px)] self-end lg:absolute lg:bottom-0 lg:left-[calc(50%+var(--f)*0.58)] lg:w-[calc(var(--f)*1.15)] lg:-translate-x-1/2"
        >
          <img
            src="/paisajes/g-retrato.webp"
            srcSet="/paisajes/g-retrato-900.webp 900w, /paisajes/g-retrato.webp 993w"
            sizes="(min-width: 1024px) 40vw, 84vw"
            alt="Golden retriever feliz, cliente de Mimo"
            fetchPriority="high"
            className="paisaje block w-full [mask-image:linear-gradient(black_88%,transparent)]"
          />
          {/* juguetes en el piso, a los pies del perro */}
          <img src="/paisajes/g-juguetes-izq.webp" alt="" className="absolute -left-[22%] bottom-[4%] w-[42%] -rotate-6 drop-shadow-[0_10px_14px_rgba(42,26,18,.16)] max-xl:hidden" />
          <img src="/paisajes/g-juguetes-der.webp" alt="" className="absolute -right-[20%] bottom-[3%] w-[36%] rotate-6 drop-shadow-[0_10px_14px_rgba(42,26,18,.16)] max-xl:hidden" />
        </motion.div>
      </div>
    </section>
  )
}
