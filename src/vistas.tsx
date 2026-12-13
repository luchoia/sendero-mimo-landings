import { AnimatePresence, motion, useInView } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode, type SVGProps } from 'react'
import { irA } from './scroll'
import { IcoCheck, Odometro } from './ui'

const suave = [0.16, 0.84, 0.24, 1] as const
const usd = (n: number) => `$${n.toLocaleString('en-US')} USD`

/* ───────── Íconos ───────── */

type Icono = SVGProps<SVGSVGElement>
const base = (p: Icono, hijos: ReactNode) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden {...p}>{hijos}</svg>
)
export const IcoHuella = (p: Icono) => (
  <svg viewBox="0 0 16 16" fill="currentColor" width={15} height={15} aria-hidden {...p}>
    <ellipse cx="8" cy="10.6" rx="3.2" ry="2.7" /><circle cx="3.9" cy="7" r="1.45" /><circle cx="6.3" cy="4.5" r="1.45" /><circle cx="9.7" cy="4.5" r="1.45" /><circle cx="12.1" cy="7" r="1.45" />
  </svg>
)
const IcoCamara = (p: Icono) => base(p, <><rect x="1.8" y="4" width="9.4" height="8" rx="1.8" /><path d="m11.2 7 3-1.8v5.6l-3-1.8" /></>)
const IcoCama = (p: Icono) => base(p, <><path d="M1.8 12.5V5.2M1.8 9.5h12.4v3M14.2 9.5V8a1.8 1.8 0 0 0-1.8-1.8H7.4v3.3" /><circle cx="4.6" cy="7.6" r="1.3" /></>)
const IcoDiario = (p: Icono) => base(p, <><rect x="2.6" y="1.9" width="10.8" height="12.2" rx="1.8" /><path d="M5.4 5.4h5.2M5.4 8h5.2M5.4 10.6h3" /></>)
const IcoChat = (p: Icono) => base(p, <path d="M2.2 7.6c0-2.8 2.6-4.8 5.8-4.8s5.8 2 5.8 4.8-2.6 4.8-5.8 4.8c-.8 0-1.5-.1-2.2-.3L2.6 13.4l.9-2.5c-.8-.9-1.3-2-1.3-3.3Z" />)
const IcoHueso = (p: Icono) => base(p, <path d="M5 6.1 9.9 11a1.7 1.7 0 1 0 2.4 1.9 1.7 1.7 0 1 0 1-2.9 1.7 1.7 0 1 0-2.4-1L6 4.1a1.7 1.7 0 1 0-2.4-1 1.7 1.7 0 1 0-1 2.9A1.7 1.7 0 1 0 5 6.1Z" />)

const secciones = [
  { id: 'hoy', nombre: 'Hoy', Icono: IcoHuella },
  { id: 'camaras', nombre: 'Cámaras', Icono: IcoCamara },
  { id: 'suites', nombre: 'Suites y spa', Icono: IcoCama },
  { id: 'diario', nombre: 'Diario', Icono: IcoDiario },
  { id: 'soporte', nombre: 'Concierge', Icono: IcoChat },
]

/* ───────── La app: misma estructura en todos los capítulos ───────── */

function Tarjeta({ activa, children }: { activa: number; children: ReactNode }) {
  return (
    <div className="tarjeta flex h-full flex-col overflow-hidden">
      <header className="flex h-[54px] shrink-0 items-center gap-3 border-b border-linea px-3.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex -space-x-1.5">
            {['T', 'L', 'C'].map((l, i) => (
              <span key={l} className={`grid size-[24px] place-items-center rounded-full text-[10.5px] font-semibold text-white ring-2 ring-white ${['bg-[#E8A14B]', 'bg-[#B08A6A]', 'bg-orquidea'][i]}`}>{l}</span>
            ))}
          </span>
          <span className="truncate text-[13px] font-medium">Toby, Lola y Canela</span>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2 rounded-full bg-[#FFF0EE] px-2.5 py-1 text-[12px] font-medium text-[#D92D20]">
          <span className="punto-vivo size-1.5 rounded-full bg-[#FF3B30] text-[#FF3B30]" />
          <span><span className="sm:hidden">En vivo</span><span className="hidden sm:inline">8 cámaras en vivo</span></span>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Secciones de la app" className="hidden w-[164px] shrink-0 flex-col gap-0.5 border-r border-linea bg-panel px-2.5 py-4 md:flex md:w-[156px] lg:max-xl:w-[58px]">
          <div className="flex items-center gap-1.5 px-2.5 pb-3 font-display text-[16px] font-extrabold tracking-[-0.04em] lg:max-xl:hidden">
            <IcoHuella width={14} height={14} className="text-orquidea" /> mimo
          </div>
          {secciones.map(({ id, nombre, Icono }, i) => (
            <button
              key={id}
              onClick={() => irA(id)}
              aria-current={i === activa ? 'page' : undefined}
              className={`flex h-[36px] items-center gap-2.5 rounded-xl px-2.5 text-left text-[13px] transition-colors ${
                i === activa ? 'bg-white font-medium text-tinta shadow-[0_0_0_1px_rgba(42,26,18,.06),0_1px_2px_rgba(42,26,18,.06)]' : 'text-gris hover:bg-white/70 hover:text-tinta'
              }`}
            >
              <Icono className={`shrink-0 ${i === activa ? 'text-orquidea' : ''}`} />
              <span className="lg:max-xl:sr-only">{nombre}</span>
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-1 flex-col">
          <nav aria-label="Secciones de la app" className="flex gap-1 overflow-x-auto border-b border-linea bg-panel px-2.5 py-2 [scrollbar-width:none] md:hidden">
            {secciones.map(({ id, nombre, Icono }, i) => (
              <button
                key={id}
                onClick={() => irA(id)}
                aria-current={i === activa ? 'page' : undefined}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] ${i === activa ? 'bg-white font-medium shadow-[0_0_0_1px_rgba(42,26,18,.06)]' : 'text-gris'}`}
              >
                <Icono width={13} height={13} className={i === activa ? 'text-orquidea' : ''} />
                {nombre}
              </button>
            ))}
          </nav>
          <div className="min-w-0 flex-1 p-4 pb-[32vw] sm:p-5 sm:pb-[32vw] lg:pb-5">{children}</div>
        </div>
      </div>
    </div>
  )
}

function Etiqueta({ children }: { children: ReactNode }) {
  return <div className="text-[12.5px] text-gris">{children}</div>
}
const titular = 'font-display text-[32px] font-bold leading-none tracking-[-0.04em] sm:text-[38px]'

function EnVivo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#FF3B30] px-2 py-[3px] text-[11px] font-semibold text-white ${className}`}>
      <span className="size-1.5 animate-pulse rounded-full bg-white" /> En vivo
    </span>
  )
}

function useReloj() {
  const [ahora, setAhora] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setAhora(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  return ahora.toLocaleTimeString('es', { hour12: false })
}

/* ───────── Cámaras ───────── */

const camaras = [
  { id: 'jardin', nombre: 'Jardín', quien: 'Toby' },
  { id: 'piscina', nombre: 'Piscina', quien: 'Nacho' },
  { id: 'suite', nombre: 'Suite 4', quien: 'Lola' },
  { id: 'spa', nombre: 'Spa', quien: 'Canela' },
]

export function TarjetaCamaras() {
  const [sel, setSel] = useState(0)
  const [premios, setPremios] = useState(1)
  const [lanzado, setLanzado] = useState(0)
  const reloj = useReloj()
  const c = camaras[sel]
  const darPremio = () => {
    if (premios >= 3) return
    setPremios((n) => n + 1)
    setLanzado((n) => n + 1)
  }

  return (
    <Tarjeta activa={1}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div>
            <Etiqueta>Cámara {sel + 1} de 8 · 4K · sin retraso</Etiqueta>
            <div className={`mt-1.5 ${titular}`}>{c.nombre}</div>
          </div>
          <button
            onClick={darPremio}
            disabled={premios >= 3}
            className="flex h-10 items-center gap-2 rounded-full bg-[#D8F24A] pl-3 pr-4 text-[13px] font-semibold text-tinta shadow-[0_8px_18px_-8px_rgba(120,150,0,.7)] transition-transform hover:-translate-y-px disabled:opacity-60"
          >
            <IcoHueso width={16} height={16} />
            {premios >= 3 ? 'Premios de hoy listos' : `Dale un premio a ${c.quien}`}
            <span className="num rounded-full bg-tinta/10 px-1.5 text-[11.5px]">{premios}/3</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_118px]">
          <div className="relative aspect-video overflow-hidden rounded-2xl bg-linea">
            <AnimatePresence initial={false}>
              <motion.div
                key={c.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: suave }}
                className="absolute inset-0"
              >
                <img src={`/guarderia/cam-${c.id}.webp`} alt={`Cámara en vivo: ${c.nombre}`} className="paneo size-full object-cover" />
              </motion.div>
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/20" />
            <div className="absolute inset-x-3 top-3 flex items-center justify-between">
              <EnVivo />
              <span className="num rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-[11px] text-white backdrop-blur">{reloj}</span>
            </div>
            <span className="absolute bottom-3 left-3 text-[12px] font-medium text-white">Cam {sel + 1} · {c.nombre} · {c.quien} está aquí</span>
            <AnimatePresence>
              {lanzado > 0 && (
                <motion.div
                  key={lanzado}
                  initial={{ opacity: 0, y: 30, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 1, 0], y: [30, -6, -6, -30], scale: [0.6, 1.05, 1, 0.9] }}
                  transition={{ duration: 2.2, times: [0, 0.2, 0.75, 1] }}
                  className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold shadow-xl"
                >
                  <IcoHueso width={16} height={16} className="text-orquidea" /> Premio en camino a {c.quien}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div role="tablist" aria-label="Elegir cámara" className="grid grid-cols-4 gap-2 sm:grid-cols-1">
            {camaras.map((x, i) => (
              <button
                key={x.id}
                role="tab"
                aria-selected={i === sel}
                onClick={() => setSel(i)}
                className={`relative aspect-video overflow-hidden rounded-xl transition-[opacity,box-shadow] ${i === sel ? 'ring-[2.5px] ring-orquidea ring-offset-2' : 'opacity-75 hover:opacity-100'}`}
              >
                <img src={`/guarderia/cam-${x.id}-480.webp`} alt="" className="absolute inset-0 size-full object-cover" />
                <span className="absolute bottom-1 left-1.5 text-[10.5px] font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,.7)]">{x.nombre}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Tarjeta>
  )
}

/* ───────── Suites y spa ───────── */

const suites = [
  { id: 'clasica', nombre: 'Clásica', detalle: 'cama ortopédica', precio: 45 },
  { id: 'jardin', nombre: 'Jardín', detalle: 'salida al césped', precio: 65 },
  { id: 'presidencial', nombre: 'Presidencial', detalle: 'cámara privada y sofá', precio: 95 },
]
const extras = [
  { id: 'spa', nombre: 'Baño de spa y secado', precio: 25, diario: false },
  { id: 'paseo', nombre: 'Paseo privado', precio: 15, diario: true },
  { id: 'cena', nombre: 'Cena gourmet', precio: 12, diario: true },
  { id: 'masaje', nombre: 'Masaje relajante', precio: 20, diario: false },
]

export function TarjetaSuites() {
  const [suite, setSuite] = useState(1)
  const [noches, setNoches] = useState(3)
  const [elegidos, setElegidos] = useState<string[]>(['spa'])
  const total = extras.reduce((t, e) => t + (elegidos.includes(e.id) ? e.precio * (e.diario ? noches : 1) : 0), suites[suite].precio * noches)
  const alternar = (id: string) => setElegidos((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))

  return (
    <Tarjeta activa={2}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div>
            <Etiqueta>Reserva para Lola · desde el 12 de marzo · precio por noche</Etiqueta>
            <Odometro valor={usd(total)} className={`mt-1.5 ${titular}`} />
          </div>
          <div className="flex h-10 items-center gap-1 rounded-full bg-panel p-1 text-[13px]">
            <button onClick={() => setNoches((n) => Math.max(1, n - 1))} aria-label="Una noche menos" className="grid size-8 place-items-center rounded-full bg-white text-[16px] shadow-[0_0_0_1px_rgba(42,26,18,.08)] hover:bg-linea">−</button>
            <span className="num w-[74px] text-center font-medium">{noches} {noches === 1 ? 'noche' : 'noches'}</span>
            <button onClick={() => setNoches((n) => Math.min(14, n + 1))} aria-label="Una noche más" className="grid size-8 place-items-center rounded-full bg-white text-[16px] shadow-[0_0_0_1px_rgba(42,26,18,.08)] hover:bg-linea">+</button>
          </div>
        </div>

        <div role="tablist" aria-label="Tipo de suite" className="grid grid-cols-3 gap-2">
          {suites.map((s, i) => {
            const on = i === suite
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={on}
                onClick={() => setSuite(i)}
                className={`relative flex h-[84px] flex-col justify-between rounded-2xl p-3 text-left transition-[background-color,color,box-shadow] duration-300 ${
                  on ? 'bg-tinta text-white shadow-[0_14px_26px_-12px_rgba(42,26,18,.7)]' : 'bg-white shadow-[0_0_0_1px_rgba(42,26,18,.09)] hover:shadow-[0_0_0_1px_rgba(42,26,18,.2)]'
                }`}
              >
                {on && (
                  <motion.span layoutId="suite-elegida" transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute -top-2.5 right-3 rounded-full bg-[#D8F24A] px-2 py-[2px] text-[10px] font-bold text-tinta">
                    Elegida
                  </motion.span>
                )}
                <span>
                  <span className="block text-[13.5px] font-semibold leading-tight">{s.nombre}</span>
                  <span className={`block truncate text-[11px] leading-tight ${on ? 'text-white/60' : 'text-gris'}`}>{s.detalle}</span>
                </span>
                <span className="num font-display text-[16px] font-bold">${s.precio}</span>
              </button>
            )
          })}
        </div>

        <ul className="grid gap-2 sm:grid-cols-2">
          {extras.map((e) => {
            const on = elegidos.includes(e.id)
            return (
              <li key={e.id}>
                <button
                  role="switch"
                  aria-checked={on}
                  onClick={() => alternar(e.id)}
                  className={`flex h-11 w-full items-center gap-2.5 rounded-xl px-3 text-left text-[12.5px] transition-colors ${on ? 'bg-[#FFEDE5]' : 'bg-panel hover:bg-linea'}`}
                >
                  <span className={`grid size-[18px] shrink-0 place-items-center rounded-md transition-colors ${on ? 'bg-orquidea text-white' : 'bg-white shadow-[0_0_0_1px_rgba(42,26,18,.15)]'}`}>
                    {on && <IcoCheck width={12} height={12} strokeWidth={2.2} />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{e.nombre}</span>
                  <span className="num shrink-0 text-gris">+${e.precio}{e.diario ? ' al día' : ''}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </Tarjeta>
  )
}

/* ───────── Diario ───────── */

const momentos = [
  { hora: '08:10', tipo: 'salud', texto: 'Llegó feliz. Revisión de la vet: 31,4 kg, todo bien' },
  { hora: '09:30', tipo: 'juego', texto: 'Paseo por el parque con Coco y Nacho, 3,2 km' },
  { hora: '12:05', tipo: 'comida', texto: 'Almuerzo: pollo con arroz. Se comió todo' },
  { hora: '13:00', tipo: 'salud', texto: 'Siesta de 1 h 50 min con su manta favorita' },
  { hora: '15:20', tipo: 'juego', texto: 'Nadó 20 min en la piscina', foto: 'piscina' },
  { hora: '17:45', tipo: 'salud', texto: 'Baño de spa, secado y cepillado' },
]
const filtros = [
  { id: 'todo', nombre: 'Todo' },
  { id: 'juego', nombre: 'Juego' },
  { id: 'comida', nombre: 'Comida' },
  { id: 'salud', nombre: 'Salud' },
]
const colorTipo: Record<string, string> = { juego: 'bg-orquidea', comida: 'bg-[#E8A14B]', salud: 'bg-[#7BA23F]' }
const anillos = [
  { nombre: 'Juego', valor: 0.82, color: '#FF6B35' },
  { nombre: 'Descanso', valor: 0.64, color: '#7BA23F' },
  { nombre: 'Comida', valor: 0.67, color: '#E8A14B' },
]

export function TarjetaDiario() {
  const [filtro, setFiltro] = useState('todo')
  const ref = useRef<HTMLDivElement>(null)
  const vista = useInView(ref, { once: true, amount: 0.5 })
  const lista = momentos.filter((m) => filtro === 'todo' || m.tipo === filtro).slice(-4)

  return (
    <Tarjeta activa={3}>
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div>
            <Etiqueta>Diario de Toby · hoy, jueves 12</Etiqueta>
            <div className={`mt-1.5 ${titular}`}>
              <Odometro valor={vista ? '6' : '0'} /> momentos · <Odometro valor={vista ? '12' : '00'} /> fotos
            </div>
          </div>
          <div role="tablist" aria-label="Filtrar el diario" className="flex rounded-full bg-panel p-1">
            {filtros.map((f) => (
              <button key={f.id} role="tab" aria-selected={f.id === filtro} onClick={() => setFiltro(f.id)} className={`relative h-7 rounded-full px-3 text-[12px] ${f.id === filtro ? 'text-white' : 'text-gris hover:text-tinta'}`}>
                {f.id === filtro && <motion.span layoutId="filtro-diario" className="absolute inset-0 rounded-full bg-tinta" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <span className="relative">{f.nombre}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_150px]">
          <ol className="relative flex flex-col">
            <span aria-hidden className="absolute bottom-3 left-[50px] top-3 w-px bg-linea" />
            <AnimatePresence mode="popLayout" initial={false}>
              {lista.map((m, i) => (
                <motion.li
                  key={m.hora}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  className="relative grid min-h-[46px] grid-cols-[42px_16px_1fr] items-center gap-1.5"
                >
                  <span className="num text-[12px] font-medium text-gris">{m.hora}</span>
                  <span className={`relative z-10 size-[11px] justify-self-center rounded-full ring-[3px] ring-white ${colorTipo[m.tipo]}`} />
                  <span className="flex min-w-0 items-center gap-2 text-[13px]">
                    <span className="min-w-0">{m.texto}</span>
                    {m.foto && <img src={`/guarderia/cam-${m.foto}-480.webp`} alt="Foto de Toby en la piscina" className="h-9 w-14 shrink-0 rounded-lg object-cover" />}
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>

          <div className="hidden flex-col items-center gap-2 sm:flex">
            <svg viewBox="0 0 120 120" width={118} height={118} role="img" aria-label="Juego 82%, descanso 64%, comida 67%">
              {anillos.map((a, i) => {
                const r = 52 - i * 14
                const largo = 2 * Math.PI * r
                return (
                  <g key={a.nombre} transform="rotate(-90 60 60)">
                    <circle cx={60} cy={60} r={r} fill="none" stroke={a.color} strokeOpacity={0.14} strokeWidth={10} />
                    <motion.circle
                      cx={60} cy={60} r={r} fill="none" stroke={a.color} strokeWidth={10} strokeLinecap="round"
                      strokeDasharray={largo}
                      initial={{ strokeDashoffset: largo }}
                      animate={{ strokeDashoffset: vista ? largo * (1 - a.valor) : largo }}
                      transition={{ duration: 1.4, ease: suave, delay: 0.2 + i * 0.15 }}
                    />
                  </g>
                )
              })}
            </svg>
            <ul className="w-full space-y-1 text-[11.5px]">
              {anillos.map((a) => (
                <li key={a.nombre} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-gris"><span className="size-2 rounded-full" style={{ background: a.color }} />{a.nombre}</span>
                  <span className="num font-semibold">{Math.round(a.valor * 100)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Tarjeta>
  )
}

/* ───────── Concierge 24/7 ───────── */

type Mensaje = { id: number; de: 'yo' | 'ana'; texto: string; foto?: string }
const respuestas = [
  { pregunta: 'Mándame una foto', texto: 'Aquí está, recién salido de la piscina.', foto: 'piscina' },
  { pregunta: '¿Cómo durmió?', texto: 'Durmió 1 h 50 min en su suite, con su manta favorita.' },
  { pregunta: 'Lo recojo a las 7', texto: 'Listo. Te lo entregamos bañado y cepillado a las 19:00.' },
]

export function TarjetaSoporte() {
  const ref = useRef<HTMLDivElement>(null)
  const vista = useInView(ref, { once: true, amount: 0.5 })
  const [mensajes, setMensajes] = useState<Mensaje[]>([])
  const [escribiendo, setEscribiendo] = useState(false)
  const [usadas, setUsadas] = useState<string[]>([])
  const id = useRef(0)

  const preguntar = (pregunta: string, texto: string, foto?: string) => {
    if (escribiendo) return
    setUsadas((u) => [...u, pregunta])
    setMensajes((m) => [...m, { id: ++id.current, de: 'yo', texto: pregunta }])
    window.setTimeout(() => setEscribiendo(true), 350)
    window.setTimeout(() => {
      setEscribiendo(false)
      setMensajes((m) => [...m, { id: ++id.current, de: 'ana', texto, foto }])
    }, 1600)
  }

  useEffect(() => {
    if (!vista) return
    const t = window.setTimeout(() => preguntar('¿Toby ya comió?', 'Sí. Almorzó a las 12:05 y se comió todo el plato.'), 500)
    return () => window.clearTimeout(t)
  }, [vista])

  return (
    <Tarjeta activa={4}>
      <div ref={ref} className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span className="relative grid size-11 place-items-center rounded-full bg-gradient-to-br from-[#FFB089] to-orquidea font-display text-[17px] font-bold text-white">
            A
            <span className="absolute bottom-0 right-0 size-3 rounded-full bg-esmeralda ring-2 ring-white" />
          </span>
          <div className="min-w-0">
            <div className="text-[14px] font-semibold">Ana, tu concierge</div>
            <div className="flex items-center gap-1.5 text-[12px] text-gris">
              <span className="punto-vivo size-1.5 rounded-full bg-esmeralda text-esmeralda" /> En línea · responde en 2 min, de día o de noche
            </div>
          </div>
        </div>

        <div className="flex h-[226px] flex-col justify-end gap-2 overflow-hidden rounded-2xl bg-panel p-3">
          <AnimatePresence initial={false}>
            {mensajes.slice(-4).map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: suave }}
                className={`max-w-[78%] rounded-2xl px-3 py-2 text-[13px] leading-snug ${m.de === 'yo' ? 'self-end rounded-br-md bg-tinta text-white' : 'self-start rounded-bl-md bg-white shadow-[0_0_0_1px_rgba(42,26,18,.06)]'}`}
              >
                {m.foto && <img src={`/guarderia/cam-${m.foto}-480.webp`} alt="Foto de Toby" className="mb-1.5 h-[88px] w-[156px] rounded-xl object-cover" />}
                {m.texto}
              </motion.div>
            ))}
            {escribiendo && (
              <motion.div key="escribe" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="escribe flex gap-1 self-start rounded-2xl rounded-bl-md bg-white px-3 py-3 shadow-[0_0_0_1px_rgba(42,26,18,.06)]">
                <span className="size-1.5 rounded-full bg-gris" /><span className="size-1.5 rounded-full bg-gris" /><span className="size-1.5 rounded-full bg-gris" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap gap-2">
          {respuestas.filter((r) => !usadas.includes(r.pregunta)).map((r) => (
            <button key={r.pregunta} onClick={() => preguntar(r.pregunta, r.texto, r.foto)} className="h-9 rounded-full bg-white px-3.5 text-[12.5px] font-medium shadow-[0_0_0_1px_rgba(42,26,18,.12)] transition-colors hover:bg-[#FFEDE5] hover:text-orquidea">
              {r.pregunta}
            </button>
          ))}
          {usadas.length > respuestas.length && <span className="flex h-9 items-center text-[12.5px] text-gris">Escríbele lo que quieras, a cualquier hora.</span>}
        </div>
      </div>
    </Tarjeta>
  )
}
