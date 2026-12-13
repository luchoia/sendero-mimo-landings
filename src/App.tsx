import { AnimatePresence, motion, useMotionTemplate, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Copia, Escena, type Paisaje } from './Escena'
import { iniciarScroll, irA } from './scroll'
import { IcoFlecha } from './ui'
import { Hero, WHATSAPP } from './Hero'
import { IcoHuella, TarjetaCamaras, TarjetaDiario, TarjetaSoporte, TarjetaSuites } from './vistas'

const capitulos = ['hoy', 'camaras', 'suites', 'diario', 'soporte']
const enlaces = [
  { id: 'camaras', nombre: 'Cámaras' },
  { id: 'suites', nombre: 'Suites y spa' },
  { id: 'diario', nombre: 'La app' },
  { id: 'soporte', nombre: 'Soporte 24/7' },
]

// Cielo por capítulo: durazno, menta, lavanda, mantequilla y atardecer rosado
const cielos = {
  arriba: ['#FFCFB0', '#BFE6D4', '#D9CCF4', '#FFE09A', '#FFBFB5'],
  medio: ['#FFE3CF', '#DDF2E6', '#ECE4FA', '#FFEEC4', '#FFDCD2'],
  abajo: ['#FFF4E6', '#F5FAEC', '#FDF4EE', '#FFF8E4', '#FFF0E2'],
  sol: ['rgba(255,190,120,0.6)', 'rgba(216,242,74,0.35)', 'rgba(255,214,236,0.6)', 'rgba(255,220,120,0.6)', 'rgba(255,150,110,0.55)'],
}

// Cada paisaje tiene suelo bajo en un lado y los perros en el otro. Con `espejo`
// los perros quedan del lado de la copia y el suelo bajo tapa la base de la tarjeta.
const paisajes: Record<string, Paisaje> = {
  camaras: { nombre: 'g-parque', ancho: 1664, alto: 413, viento: 2, w: 108, x: 0, contenido: 0, frac: 0.586, horizonte: 'calc(100% - 10vw)', mw: 200, mx: -100, mt: 40 },
  suites: { nombre: 'g-suite', ancho: 1664, alto: 351, espejo: true, w: 108, x: -8, contenido: 0, frac: 0.63, horizonte: 'calc(100% - 7.5vw)', mw: 200, mx: 0, mt: 38 },
  diario: { nombre: 'g-playa', ancho: 1664, alto: 419, viento: 3, w: 108, x: 0, contenido: 0, frac: 0.566, horizonte: 'calc(100% - 10.5vw)', mw: 200, mx: -100, mt: 43 },
  soporte: { nombre: 'g-colina', ancho: 1664, alto: 386, viento: 3, espejo: true, w: 104, x: -8, contenido: 0, frac: 0.725, horizonte: 'calc(100% - 5vw)', mw: 170, mx: 0, mt: 41 },
}

function Cielo() {
  const { scrollY } = useScroll()
  const [topes, setTopes] = useState([0, 1, 2, 3, 4])
  useEffect(() => {
    const medir = () => setTopes(capitulos.map((id) => (document.getElementById(id)?.offsetTop ?? 0) - window.innerHeight * 0.35))
    medir()
    window.addEventListener('resize', medir)
    const t = window.setTimeout(medir, 600)
    return () => { window.removeEventListener('resize', medir); window.clearTimeout(t) }
  }, [])
  const cap = useTransform(scrollY, topes, [0, 1, 2, 3, 4])
  const a = useTransform(cap, [0, 1, 2, 3, 4], cielos.arriba)
  const m = useTransform(cap, [0, 1, 2, 3, 4], cielos.medio)
  const b = useTransform(cap, [0, 1, 2, 3, 4], cielos.abajo)
  const s = useTransform(cap, [0, 1, 2, 3, 4], cielos.sol)
  const fondo = useMotionTemplate`radial-gradient(110% 65% at 70% 80%, ${s}, transparent 60%), linear-gradient(180deg, ${a} 0%, ${m} 48%, ${b} 100%)`
  return <motion.div aria-hidden className="fixed inset-0 -z-10" style={{ background: fondo }} />
}

function Logo({ grande }: { grande?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`grid place-items-center rounded-[9px] bg-orquidea text-white ${grande ? 'size-8' : 'size-7'}`}>
        <IcoHuella width={grande ? 18 : 16} height={grande ? 18 : 16} />
      </span>
      <span className={`font-display font-extrabold tracking-[-0.05em] ${grande ? 'text-[26px]' : 'text-[21px]'}`}>mimo</span>
    </span>
  )
}

function Barra() {
  const { scrollY } = useScroll()
  const [arriba, setArriba] = useState(true)
  const [encima, setEncima] = useState(false)
  const [abierta, setAbierta] = useState(false)
  const [movil, setMovil] = useState(() => window.matchMedia('(max-width: 820px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 820px)')
    const cambio = () => setMovil(mq.matches)
    mq.addEventListener('change', cambio)
    return () => mq.removeEventListener('change', cambio)
  }, [])
  useMotionValueEvent(scrollY, 'change', (v) => {
    setArriba(v < 80)
    if (abierta && Math.abs(v - (scrollY.getPrevious() ?? v)) > 2) setAbierta(false)
  })
  const expandida = abierta || encima || (arriba && !movil)

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <motion.nav
        layout
        aria-label="Principal"
        onMouseEnter={() => !movil && setEncima(true)}
        onMouseLeave={() => setEncima(false)}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        style={{ borderRadius: 28 }}
        className={`pildora-cristal pointer-events-auto flex items-center overflow-hidden ${movil && expandida ? 'flex-col items-stretch p-2' : 'h-[56px] px-2'}`}
      >
        <motion.button
          layout="position"
          onClick={() => (expandida && !movil ? irA('hoy') : setAbierta((v) => !v))}
          aria-expanded={expandida}
          aria-label="Mimo, abrir menú"
          className="flex h-10 items-center rounded-full px-2"
        >
          <Logo />
        </motion.button>
        <AnimatePresence initial={false}>
          {expandida && (
            <motion.ul
              key="enlaces"
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)', transition: { delay: 0.08 } }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              className={movil ? 'flex flex-col gap-0.5 pb-1 pt-1' : 'flex items-center gap-0.5'}
            >
              {enlaces.map((e) => (
                <li key={e.id}>
                  <button
                    onClick={() => { irA(e.id); setAbierta(false); setEncima(false) }}
                    className={`whitespace-nowrap rounded-full px-3.5 text-[14.5px] text-gris transition-colors hover:bg-white/80 hover:text-tinta ${movil ? 'h-10 w-full text-left' : 'h-9'}`}
                  >
                    {e.nombre}
                  </button>
                </li>
              ))}
              <li className={movil ? 'pt-1' : 'pl-1'}>
                <a href={WHATSAPP} target="_blank" rel="noreferrer" className={`boton-mandarina inline-flex h-10 items-center justify-center rounded-full px-4 text-[14.5px] font-medium ${movil ? 'w-full' : ''}`}>
                  Agenda una visita
                </a>
              </li>
            </motion.ul>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  )
}

function Pie() {
  return (
    <footer className="relative px-6 pb-8 pt-24 sm:px-10 lg:px-[clamp(24px,5.5vw,96px)]">
      <div className="grid gap-10 border-t border-tinta/10 pt-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo grande />
          <p className="mt-4 max-w-[34ch] text-[15px] leading-relaxed text-gris">
            Guardería, hotel y spa para perros. Cuidadores certificados, veterinaria en casa y cámaras en cada sala.
          </p>
        </div>
        {[
          ['Servicios', ['Guardería de día', 'Hotel y suites', 'Spa y baño', 'Paseos privados']],
          ['La app', ['Cámaras en vivo', 'Diario con fotos', 'Reservas', 'Concierge 24/7']],
          ['Mimo', ['Quiénes somos', 'Nuestros cuidadores', 'Visita guiada', 'Escríbenos por WhatsApp']],
        ].map(([t, items]) => (
          <div key={t as string}>
            <div className="text-[13px] font-medium text-suave">{t}</div>
            <ul className="mt-3 space-y-2 text-[15px]">
              {(items as string[]).map((i) => (
                <li key={i}><a href="#hoy" className="text-[#4A3A30] transition-colors hover:text-orquidea">{i}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div aria-hidden className="display mt-16 select-none text-center text-[clamp(110px,30vw,460px)] font-extrabold leading-[0.8] text-orquidea/[0.12]">mimo</div>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-[13px] text-gris">
        <span>© 2026 Mimo. Hecho con cariño para los que tienen cola.</span>
        <span>Privacidad · Términos · Cookies</span>
      </div>
    </footer>
  )
}

export default function App() {
  useEffect(() => iniciarScroll(), [])

  return (
    <div className="grano relative">
      <Cielo />
      <Barra />
      <main>
        <Hero />
        <Escena
          id="camaras"
          lado="izq"
          paisaje={paisajes.camaras}
          copia={
            <Copia
              ojo="01 · Cámaras en vivo"
              titulo="Míralo jugar desde donde estés."
              filas={[
                ['8 cámaras', 'en HD, una en cada sala, suite, jardín y piscina'],
                ['1 toque', 'y ya lo ves en la app, desde el celular o la compu'],
              ]}
            />
          }
          tarjeta={<TarjetaCamaras />}
        />
        <Escena
          id="suites"
          lado="der"
          paisaje={paisajes.suites}
          copia={
            <Copia
              ojo="02 · Suites y spa"
              titulo="Descansa mejor que en casa."
              filas={[
                ['22 °C', 'en cada suite, con cama ortopédica y música suave'],
                ['1 de 4', 'un cuidador por cada 4 perros, todo el día'],
              ]}
            />
          }
          tarjeta={<TarjetaSuites />}
        />
        <Escena
          id="diario"
          lado="izq"
          paisaje={paisajes.diario}
          copia={
            <Copia
              ojo="03 · La app"
              titulo="Su día completo, en tu bolsillo."
              filas={[
                ['12 fotos', 'al día y un video resumen antes de la salida'],
                ['3 veces', 'al día la veterinaria revisa apetito, energía y ánimo'],
              ]}
            />
          }
          tarjeta={<TarjetaDiario />}
        />
        <Escena
          id="soporte"
          lado="der"
          ultima
          paisaje={paisajes.soporte}
          copia={
            <Copia ojo="04 · Soporte 24/7 y membresía" titulo="Alguien responde. A cualquier hora.">
              <div className="mt-8 flex items-end gap-4">
                <span className="display num text-[clamp(64px,7vw,104px)] leading-[0.8]">$35</span>
                <span className="pb-1 text-[16px] leading-snug text-[#4A3A30] sm:text-[17px]">USD al día ·<br />comida, paseos y cámaras incluidos</span>
              </div>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="boton-mandarina mt-8 inline-flex h-[54px] items-center gap-2 rounded-full px-7 text-[16px] font-medium">
                Agenda una visita gratis <IcoFlecha />
              </a>
            </Copia>
          }
          tarjeta={<TarjetaSoporte />}
        />
      </main>
      <Pie />
    </div>
  )
}
