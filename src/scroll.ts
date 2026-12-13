import Lenis from 'lenis'

let lenis: Lenis | null = null

export function iniciarScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.9 })
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

export function irA(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView()
}
