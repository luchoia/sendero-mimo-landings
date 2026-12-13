import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Viento } from './Viento'

export type Paisaje = {
  nombre: string
  ancho: number
  alto: number
  viento?: number
  espejo?: boolean // invierte el paisaje en horizontal
  // Escritorio. El borde superior del paisaje se calcula desde el final del
  // contenido de la tarjeta: así ningún dato queda tapado en ningún ancho.
  w: number // ancho en vw
  x: number // desplazamiento izquierdo en vw
  contenido: number // px desde el borde superior de la tarjeta hasta su último dato, más margen
  frac: number // punto más alto de la silueta sobre la tarjeta, en fracción del alto de la imagen
  horizonte?: string // si existe, la línea `frac` de la silueta va a esta altura CSS (horizonte fijo)
  // Móvil: ancho, desplazamiento y altura visible desde la base de la sección, todo en vw
  mw: number
  mx: number
  mt: number
  mpb?: number // relleno inferior de la sección en móvil, en vw
  lejos?: { fuente: string; alto: number; w: number; x: number; sobre: number; o: number }
}

type Props = {
  id: string
  lado: 'izq' | 'der' // lado de la tarjeta
  copia: ReactNode
  tarjeta: ReactNode
  paisaje: Paisaje
  primera?: boolean
  ultima?: boolean
  cardTop?: string
  copyTop?: string
}

const facil = [0.16, 0.84, 0.24, 1] as const

// Curva suave entre a y b: el cruce de lado arranca y frena sin tirones
const suave = (t: number, a = 0.1, b = 0.6) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

function useEscritorio() {
  const consulta = '(min-width: 1024px)'
  const [es, setEs] = useState(() => window.matchMedia(consulta).matches)
  useEffect(() => {
    const mq = window.matchMedia(consulta)
    const cambio = () => setEs(mq.matches)
    mq.addEventListener('change', cambio)
    return () => mq.removeEventListener('change', cambio)
  }, [])
  return es
}

export function Escena({ id, lado, copia, tarjeta, paisaje: p, primera, ultima, cardTop, copyTop }: Props) {
  const ref = useRef<HTMLElement>(null)
  const quieto = useReducedMotion()
  const escritorio = useEscritorio()
  const viaje = escritorio && !quieto
  const { scrollYProgress: entrada } = useScroll({ target: ref, offset: ['start end', 'start start'] })
  const { scrollYProgress: salida } = useScroll({ target: ref, offset: ['end end', 'end start'] })
  const { scrollYProgress: paso } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  // El primer plano sube hasta su lugar mientras la escena entra y nunca pasa de ahí:
  // en ningún momento tapa más de la tarjeta que en reposo.
  const yCerca = useTransform(entrada, [0, 1], quieto ? ['0%', '0%'] : ['34%', '0%'])
  const yMedio = useTransform(entrada, [0, 1], quieto ? [0, 0] : [80, 0])
  const yLejos = useTransform(paso, [0, 0.5, 1], quieto ? [0, 0, 0] : [-70, 0, 70])
  const nieblaArriba = useTransform(entrada, [0.5, 1], [1, 0])
  const nieblaAbajo = useTransform(salida, [0, 0.1], [0, 1])

  // Viaje de la tarjeta (escritorio): queda fija en pantalla mientras los paisajes
  // pasan por delante. La sección la recorta en su borde, así se hunde detrás del
  // suelo de un capítulo y renace del siguiente. Las dos copias siguen la misma
  // curva en el cruce, por eso se leen como una sola tarjeta que cambia de lado.
  const { scrollY } = useScroll()
  const inicio = useMotionValue(0) // borde superior de la sección en el documento
  const cruce = useMotionValue(0) // distancia horizontal entre los dos lados, en px
  useEffect(() => {
    const medir = () => {
      const el = ref.current
      if (!el) return
      const vw = window.innerWidth
      inicio.set(el.getBoundingClientRect().top + window.scrollY)
      cruce.set(vw - 2 * Math.min(64, Math.max(20, 0.035 * vw)) - Math.min(840, 0.54 * vw))
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(document.body)
    return () => ro.disconnect()
  }, [inicio, cruce])
  const signo = lado === 'izq' ? 1 : -1 // hacia dónde queda el otro lado
  const fijaY = useTransform([scrollY, inicio], ([v, t]: number[]) => (viaje ? v - t : 0))
  const viajeX = useTransform([entrada, salida, cruce], ([e, s, d]: number[]) => {
    if (!viaje) return 0
    const llega = primera ? 0 : signo * d * (1 - suave(e))
    const sale = ultima ? 0 : signo * d * suave(s)
    return llega + sale
  })
  const viajeEscala = useTransform([entrada, salida], ([e, s]: number[]) => {
    if (!viaje) return 1
    const curva = (t: number) => Math.sin(Math.PI * suave(t, 0, 0.7))
    return 1 - 0.05 * ((primera ? 0 : curva(e)) + (ultima ? 0 : curva(s)))
  })

  const tarjetaIzq = lado === 'izq'
  const archivo = `/paisajes/${p.nombre}`
  const levanta = (p.frac * p.w * p.alto) / p.ancho
  const vars = {
    '--card-top': cardTop ?? 'clamp(170px,22svh,210px)',
    '--copy-top': copyTop ?? 'clamp(140px,19svh,190px)',
    '--ft': p.horizonte ? `calc(${p.horizonte} - ${levanta.toFixed(2)}vw)` : `calc(var(--card-top) + ${p.contenido}px - ${levanta.toFixed(2)}vw)`,
    '--horizonte': `calc(var(--ft) + ${levanta.toFixed(2)}vw)`,
    '--fw': `${p.w}vw`,
    '--fx': `${p.x}vw`,
    '--mt': `calc(100% - ${p.mt}vw)`,
    '--mw': `${p.mw}vw`,
    '--mx': `${p.mx}vw`,
    '--mpb': `${p.mpb ?? 9}vw`,
  } as CSSProperties

  return (
    <section id={id} ref={ref} style={vars} className="relative overflow-clip pb-[var(--mpb)] pt-[104px] lg:h-[max(100svh,860px)] lg:p-0">
      {/* capa lejana: silueta de cordillera en neblina, detrás de la tarjeta */}
      {p.lejos && <motion.img
        src={`/paisajes/lejos-${p.lejos.fuente}.webp`}
        alt=""
        loading={primera ? 'eager' : 'lazy'}
        className="paisaje absolute z-0 max-w-none max-lg:hidden"
        style={{
          y: yLejos,
          opacity: p.lejos.o,
          width: `${p.lejos.w}vw`,
          left: `${p.lejos.x}vw`,
          top: `calc(var(--horizonte) - ${p.lejos.sobre}px)`,
          aspectRatio: `1200/${p.lejos.alto}`,
        }}
      />}

      {/* copy */}
      <motion.div
        style={{ y: yMedio }}
        className={`relative z-30 px-6 sm:px-10 lg:absolute lg:top-[var(--copy-top)] lg:w-[min(520px,34vw)] lg:px-0 ${
          tarjetaIzq ? 'lg:right-[clamp(24px,5.5vw,96px)]' : 'lg:left-[clamp(24px,5.5vw,96px)]'
        }`}
      >
        {copia}
      </motion.div>

      {/* tarjeta de la app, detrás del primer plano */}
      <motion.div
        data-tarjeta
        style={{ y: fijaY, x: viajeX, scale: viajeEscala }}
        className={`relative z-10 mx-4 mt-10 will-change-transform sm:mx-10 lg:absolute lg:bottom-3 lg:top-[var(--card-top)] lg:mx-0 lg:mt-0 lg:w-[min(840px,54vw)] ${
          tarjetaIzq ? 'lg:left-[clamp(20px,3.5vw,64px)]' : 'lg:right-[clamp(20px,3.5vw,64px)]'
        }`}
      >
        <motion.div
          className="h-full"
          initial={quieto || (viaje && !primera) ? false : { opacity: 0, y: 60 }}
          {...(primera ? { animate: { opacity: 1, y: 0 } } : { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 } })}
          transition={{ duration: 1.1, ease: facil, delay: primera ? 0.25 : 0 }}
        >
          {tarjeta}
        </motion.div>
      </motion.div>

      {/* primer plano recortado: tapa la base y los bordes externos de la tarjeta */}
      <motion.div
        aria-hidden
        data-src={`${archivo}.webp`}
        data-espejo={p.espejo || undefined}
        className="paisaje absolute left-[var(--mx)] top-[var(--mt)] z-20 w-[var(--mw)] lg:left-[var(--fx)] lg:top-[var(--ft)] lg:w-[var(--fw)]"
        style={{ y: yCerca }}
      >
        <motion.div
          initial={primera && !quieto ? { opacity: 0, y: 60 } : false}
          animate={primera ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1.4, ease: facil }}
        >
          {p.viento ? (
            <Viento src={`${archivo}.webp`} ancho={p.ancho} alto={p.alto} fuerza={p.viento} className={p.espejo ? '-scale-x-100' : ''} />
          ) : (
            <img
              src={`${archivo}.webp`}
              srcSet={`${archivo}-900.webp 900w, ${archivo}.webp 1664w`}
              sizes={`(min-width: 1024px) ${p.w}vw, ${p.mw}vw`}
              alt=""
              loading={primera ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={primera ? 'high' : 'auto'}
              className={`block w-full ${p.espejo ? '-scale-x-100' : ''}`}
              style={{ aspectRatio: `${p.ancho}/${p.alto}` }}
            />
          )}
        </motion.div>
      </motion.div>

      {/* neblina entre escenas */}
      {!primera && (
        <motion.div className="pointer-events-none absolute inset-x-0 top-0 z-[26] h-[34vh]" style={{ opacity: nieblaArriba, background: 'linear-gradient(var(--niebla), transparent)' }} />
      )}
      <motion.div className="pointer-events-none absolute inset-x-0 bottom-0 z-[26] h-[40vh]" style={{ opacity: nieblaAbajo, background: 'linear-gradient(transparent, var(--niebla))' }} />
    </section>
  )
}

// Bloque de copy de cada capítulo
export function Copia({ ojo, titulo, filas, children }: { ojo: string; titulo: ReactNode; filas?: [string, string][]; children?: ReactNode }) {
  return (
    <motion.div initial="oculto" whileInView="visible" viewport={{ once: true, amount: 0.4 }} variants={{ visible: { transition: { staggerChildren: 0.09 } } }}>
      <motion.div variants={aparecer} className="flex items-center gap-2 text-[14px] font-medium">
        <span className="size-1.5 rounded-full bg-orquidea" />
        {ojo}
      </motion.div>
      <motion.h2 variants={aparecer} className="display mt-4 text-balance text-[clamp(36px,3.9vw,58px)]">
        {titulo}
      </motion.h2>
      {filas && (
        <motion.dl variants={aparecer} className="mt-7 border-t border-tinta/10">
          {filas.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[128px_1fr] gap-4 border-b border-tinta/10 py-4 sm:grid-cols-[140px_1fr]">
              <dt className="num font-display text-[24px] font-semibold leading-tight tracking-[-0.035em] sm:text-[27px]">{k}</dt>
              <dd className="pt-1 text-[15.5px] leading-snug text-[#2A313B] sm:text-[16.5px]">{v}</dd>
            </div>
          ))}
        </motion.dl>
      )}
      {children && <motion.div variants={aparecer}>{children}</motion.div>}
    </motion.div>
  )
}

export const aparecer = {
  oculto: { opacity: 0, y: 22, filter: 'blur(8px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: facil } },
}
