import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { LangCtx, T } from './i18n'
import SunField from './components/SunField'
import Splash from './components/Splash'
import { Nav, Hero, Marquee, Task1, Task2, Task3, AIUsage, About } from './components/Sections'

gsap.registerPlugin(ScrollTrigger)

const initialLang = () => {
  try {
    const q = new URLSearchParams(location.search).get('lang')
    if (q === 'sk' || q === 'en') return q
    return localStorage.getItem('lang') || 'en'
  } catch { return 'en' }
}

export default function App() {
  const [lang, setLangState] = useState(initialLang)
  const isPrint = typeof location !== 'undefined' && new URLSearchParams(location.search).has('print')
  const [intro, setIntro] = useState(!isPrint)
  useEffect(() => { if (isPrint) document.documentElement.classList.add('printmode') }, [isPrint])
  const main = useRef(null)

  const setLang = (l) => {
    setLangState(l)
    try { localStorage.setItem('lang', l) } catch { /* private mode */ }
  }
  useEffect(() => { document.documentElement.lang = lang; document.title = T[lang].meta }, [lang])

  // smooth scroll
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09 })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(tick); lenis.destroy() }
  }, [])

  const done = useCallback(() => setIntro(false), [])

  // entrance + scroll animations (re-run when language changes so new text is wired)
  useLayoutEffect(() => {
    if (intro || isPrint) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-h .ln > span', { yPercent: 115, duration: 1.1, stagger: 0.08, ease: 'expo.out' })
      gsap.from('.kicker, .hero-foot', { opacity: 0, y: 20, duration: 1, delay: 0.4 })

      gsap.utils.toArray('.big').forEach((el) => {
        gsap.from(el.querySelectorAll('.ln > span'), {
          yPercent: 115, duration: 1, stagger: 0.08, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
      gsap.utils.toArray('.rv').forEach((el) => {
        gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
      })
      gsap.from('.tbl .row', { opacity: 0, x: -24, stagger: 0.05, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: '.tbl', start: 'top 80%' } })
      gsap.utils.toArray('.bar-fill').forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
      })
      gsap.from('.season-svg rect', { scaleY: 0, transformOrigin: 'bottom', stagger: 0.03, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: '.season-svg', start: 'top 85%' } })
      gsap.utils.toArray('.count').forEach((el) => {
        const to = parseFloat(el.dataset.to), o = { v: 0 }
        gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: () => { el.textContent = o.v.toFixed(2) } })
      })
      gsap.from('.lp', { opacity: 0, y: 14, filter: 'blur(6px)', stagger: 0.18, duration: 0.8, ease: 'power2.out', scrollTrigger: { trigger: '.letter', start: 'top 75%' } })
      gsap.to('.mq-track', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 })
    }, main)
    ScrollTrigger.refresh()
    return () => ctx.revert()
  }, [intro, lang])

  // light up any card under the sun
  useEffect(() => {
    const onMove = (e) => {
      for (const el of document.querySelectorAll('.card, .qa, .bot, .letter, .step, .ai-row')) {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--lx', e.clientX - r.left + 'px')
        el.style.setProperty('--ly', e.clientY - r.top + 'px')
      }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <LangCtx.Provider value={{ lang, setLang }}>
      <SunField power={intro ? 0 : 1} />
      <div className="glow" aria-hidden="true" />
      {intro && <Splash onDone={done} />}
      <Nav onLang={setLang} />
      <main ref={main} className={intro ? 'hold' : ''}>
        <Hero />
        <Marquee />
        <Task1 />
        <Task2 />
        <Task3 />
        <AIUsage />
        <About />
      </main>
    </LangCtx.Provider>
  )
}
