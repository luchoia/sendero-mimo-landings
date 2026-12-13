import type { ReactNode, SVGProps } from 'react'

// Odómetro: cada dígito es una columna 0 a 9 que rueda hasta su valor.
export function Odometro({ valor, className = '' }: { valor: string; className?: string }) {
  const chars = valor.split('')
  return (
    <span data-odometro className={`num relative inline-flex leading-none ${className}`}>
      <span className="sr-only">{valor}</span>
      {chars.map((c, i) => {
        const desdeDerecha = chars.length - i
        if (!/\d/.test(c)) return <span key={`s${desdeDerecha}`} aria-hidden>{c === ' ' ? '\u00a0' : c}</span>
        const d = Number(c)
        return (
          <span key={`d${desdeDerecha}`} aria-hidden data-odo className="relative inline-block h-[1em] overflow-hidden">
            <span className="invisible">0</span>
            <span
              className="absolute inset-x-0 top-0 flex flex-col"
              style={{
                transform: `translateY(${-d}em)`,
                transition: `transform 1100ms cubic-bezier(.16,.84,.24,1) ${desdeDerecha * 45}ms`,
              }}
            >
              {Array.from({ length: 10 }, (_, n) => <span key={n} className="h-[1em]">{n}</span>)}
            </span>
          </span>
        )
      })}
    </span>
  )
}

type Icono = SVGProps<SVGSVGElement>
const base = (p: Icono, hijos: ReactNode) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" width={15} height={15} aria-hidden {...p}>{hijos}</svg>
)

export const IcoCheck = (p: Icono) => base(p, <path d="m3.5 8.4 2.9 2.8 6.1-6.4" />)
export const IcoFlecha = (p: Icono) => base(p, <path d="M3 8h10m-4-4 4 4-4 4" />)
