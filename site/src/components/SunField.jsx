import { useEffect, useRef } from 'react'

// Full-screen WebGL layer: a dark topographic "energy map" that only becomes
// visible where the sun (your cursor / finger) shines on it.
const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m; uniform float s; uniform float pwr;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.02+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r; float asp=r.x/r.y;
 vec2 q=vec2(uv.x*asp,uv.y);
 vec2 mm=vec2(m.x/r.x*asp,1.-m.y/r.y);
 float f=fbm(q*2.2+vec2(0.,s*.35)+t*.015);
 // contour lines
 float k=f*18.; float w=fwidth(k);
 float line=smoothstep(.5-w*2.,.5,abs(fract(k)-.5));
 float k5=k/5.; float w5=fwidth(k5);
 float major=smoothstep(.5-w5*3.5,.5,abs(fract(k5)-.5));
 float d=distance(q,mm);
 float sun=exp(-d*d*67.)*pwr;           // soft key light (small sun)
 float core=exp(-d*d*640.)*pwr;         // hot centre
 vec3 ink=vec3(.035,.032,.028);
 vec3 gold=vec3(1.,.82,.25), ember=vec3(1.,.45,.1);
 vec3 lit=mix(ember,gold,smoothstep(.0,.6,sun));
 vec3 col=ink;
 col+=vec3(.06,.055,.05)*line*.35;                 // almost invisible in the dark
 col+=lit*(line*.7+major*.6)*sun*2.2;             // contours catch the light
 col+=ember*sun*sun*.16+gold*core*.22;             // atmosphere
 float g=h(gl_FragCoord.xy+t)*.035; col+=g-.017;   // film grain
 gl_FragColor=vec4(col,1.);
}`

export default function SunField({ power = 1 }) {
  const ref = useRef(null)
  const pwrRef = useRef(power)
  pwrRef.current = power

  useEffect(() => {
    const c = ref.current
    const gl = c.getContext('webgl', { antialias: false, premultipliedAlpha: false })
    if (!gl) { c.classList.add('nogl'); return }
    gl.getExtension('OES_standard_derivatives')
    const fragSrc = '#extension GL_OES_standard_derivatives : enable\n' + FRAG
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s }
    const pr = gl.createProgram()
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT))
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fragSrc))
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.classList.add('nogl'); return }
    gl.useProgram(pr)
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(pr, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const U = (n) => gl.getUniformLocation(pr, n)
    const uR = U('r'), uT = U('t'), uM = U('m'), uS = U('s'), uP = U('pwr')

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let W = 0, H = 0
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight
      c.width = W * dpr; c.height = H * dpr
      gl.viewport(0, 0, c.width, c.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const target = { x: W * 0.62, y: H * 0.42 }
    const cur = { ...target }
    let lastMove = 0
    const onMove = (e) => {
      const p = e.touches ? e.touches[0] : e
      target.x = p.clientX; target.y = p.clientY; lastMove = performance.now()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })

    let raf, t0 = performance.now(), live = 0
    const loop = (now) => {
      const t = (now - t0) / 1000
      // idle: the sun drifts slowly on its own
      if (now - lastMove > 2500) {
        target.x = W * (0.55 + 0.28 * Math.sin(t * 0.21))
        target.y = H * (0.45 + 0.22 * Math.sin(t * 0.33 + 1))
      }
      cur.x += (target.x - cur.x) * 0.08
      cur.y += (target.y - cur.y) * 0.08
      live += (pwrRef.current - live) * 0.05
      document.documentElement.style.setProperty('--sx', cur.x + 'px')
      document.documentElement.style.setProperty('--sy', cur.y + 'px')
      gl.uniform2f(uR, c.width, c.height)
      gl.uniform1f(uT, t)
      gl.uniform2f(uM, cur.x * dpr, cur.y * dpr)
      gl.uniform1f(uS, window.scrollY / H)
      gl.uniform1f(uP, live)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
    }
  }, [])

  return <canvas ref={ref} className="sunfield" aria-hidden="true" />
}
