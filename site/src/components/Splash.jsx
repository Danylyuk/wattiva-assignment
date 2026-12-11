import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useLang, T } from '../i18n'

// ~2 s intro: darkness → sunrise → curtain lifts.
export default function Splash({ onDone }) {
  const root = useRef(null)
  const [n, setN] = useState(0)
  const { lang } = useLang()

  useEffect(() => {
    const ctx = gsap.context(() => {
      const c = { v: 0 }
      const tl = gsap.timeline({ onComplete: onDone })
      tl.to(c, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => setN(Math.round(c.v)) }, 0)
        .fromTo('.sp-sun', { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out' }, 0.1)
        .fromTo('.sp-ray', { scaleX: 0 }, { scaleX: 1, duration: 1, stagger: 0.03, ease: 'expo.out' }, 0.25)
        .fromTo('.sp-word span', { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.035, ease: 'expo.out' }, 0.35)
        .to('.sp-word span', { yPercent: -110, duration: 0.45, stagger: 0.02, ease: 'expo.in' }, 1.5)
        .to('.sp-sun', { scale: 14, opacity: 0, duration: 0.7, ease: 'expo.in' }, 1.5)
        .to(root.current, { clipPath: 'inset(0 0 100% 0 round 0 0 40px 40px)', duration: 0.6, ease: 'expo.inOut' }, 1.75)
    }, root)
    return () => ctx.revert()
  }, [onDone])

  const word = 'WATTIVA × DMYTRO'
  return (
    <div className="splash" ref={root}>
      <div className="sp-center">
        <div className="sp-sun">
          {Array.from({ length: 12 }).map((_, i) => (
            <i key={i} className="sp-rayw" style={{ transform: `rotate(${i * 30}deg)` }}><b className="sp-ray" /></i>
          ))}
        </div>
        <div className="sp-word" aria-label={word}>
          {word.split('').map((ch, i) => <span key={i}>{ch === ' ' ? ' ' : ch}</span>)}
        </div>
      </div>
      <div className="sp-foot">
        <span>{T[lang].splash}</span>
        <span className="sp-count">{String(n).padStart(3, '0')}</span>
      </div>
    </div>
  )
}
