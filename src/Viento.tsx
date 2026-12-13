import { useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

// Brisa: un shader desplaza las puntas del recorte y deja quieta la base.
// Si no hay WebGL o el usuario pide menos movimiento, queda la imagen fija.

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() {
  uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D img;
uniform float t;
uniform float fuerza;
uniform vec2 px;
void main() {
  float alto = pow(1.0 - uv.y, 1.7);
  float rafaga = 0.65 + 0.35 * sin(t * 0.37 + uv.x * 2.0);
  float ola = sin(t * 1.15 + uv.x * 6.5) * 0.65 + sin(t * 1.9 + uv.x * 15.0 + uv.y * 3.0) * 0.35;
  vec2 d = vec2(ola * rafaga * fuerza * alto * px.x, abs(ola) * fuerza * alto * 0.12 * px.y);
  gl_FragColor = texture2D(img, uv - d);
}`

export function Viento({ src, ancho, alto, fuerza, className = '' }: { src: string; ancho: number; alto: number; fuerza: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reducido = useReducedMotion()
  const [falla, setFalla] = useState(false)

  useEffect(() => {
    if (reducido) return
    const canvas = ref.current!
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!gl) return setFalla(true)

    const shader = (tipo: number, codigo: string) => {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, codigo)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFalla(true)
    gl.useProgram(prog)

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aP = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(aP)
    gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0)
    const uT = gl.getUniformLocation(prog, 't')
    gl.uniform1f(gl.getUniformLocation(prog, 'fuerza'), fuerza)
    gl.uniform2f(gl.getUniformLocation(prog, 'px'), 1 / ancho, 1 / alto)

    let listo = false
    let visible = false
    let raf = 0
    const t0 = performance.now()

    const dibujar = () => {
      raf = 0
      if (!listo || !visible) return
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uT, (performance.now() - t0) / 1000)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      raf = requestAnimationFrame(dibujar)
    }
    const arrancar = () => { if (!raf) raf = requestAnimationFrame(dibujar) }

    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      const tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      // alfa premultiplicado: el filtrado lineal no deja halos claros
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      listo = true
      arrancar()
    }
    img.onerror = () => setFalla(true)
    img.src = src

    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      arrancar()
    }
    const ro = new ResizeObserver(medir)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) arrancar()
    }, { rootMargin: '200px' })
    io.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [src, ancho, alto, fuerza, reducido])

  if (reducido || falla) return <img src={src} alt="" className={`paisaje block w-full ${className}`} style={{ aspectRatio: `${ancho}/${alto}` }} />
  return <canvas ref={ref} aria-hidden className={`paisaje block w-full ${className}`} style={{ aspectRatio: `${ancho}/${alto}` }} />
}
