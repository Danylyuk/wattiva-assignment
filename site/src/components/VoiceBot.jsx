import { useEffect, useRef, useState } from 'react'
import { useLang, T } from '../i18n'

// Browser voice call via Vapi Web SDK. Keys come from .env (VITE_VAPI_*).
const KEY = import.meta.env.VITE_VAPI_PUBLIC_KEY
const ASSIST = { en: import.meta.env.VITE_VAPI_ASSISTANT_EN, sk: import.meta.env.VITE_VAPI_ASSISTANT_SK }

export default function VoiceBot() {
  const { lang } = useLang()
  const t = T[lang].t2
  const [botLang, setBotLang] = useState(lang)
  const [state, setState] = useState('idle') // idle | connecting | live
  const [lines, setLines] = useState([])
  const vapi = useRef(null)
  const orb = useRef(null)

  useEffect(() => { if (state === 'idle') setBotLang(lang) }, [lang, state])

  const ready = Boolean(KEY && ASSIST[botLang])

  // load the SDK up front so the click stays a "user gesture" (iOS needs that for the mic prompt)
  const sdk = useRef(null)
  useEffect(() => { if (KEY) import('@vapi-ai/web').then((m) => { sdk.current = m.default }) }, [])

  const start = async () => {
    if (state !== 'idle') { vapi.current?.stop(); return }
    if (!ready) return
    setState('connecting'); setLines([])
    // ask for the microphone immediately inside the tap — iOS Safari/Chrome only prompt here
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      s.getTracks().forEach((t) => t.stop())
    } catch {
      setState('idle')
      setLines([{ who: 'assistant', text: lang === 'sk' ? 'Prístup k mikrofónu je zablokovaný. Povoľte ho v nastaveniach prehliadača.' : 'Microphone access is blocked. Please allow it in your browser settings.' }])
      return
    }
    if (!vapi.current) {
      const Vapi = sdk.current || (await import('@vapi-ai/web')).default
      const v = new Vapi(KEY)
      v.on('call-start', () => setState('live'))
      v.on('call-end', () => { setState('idle'); orb.current?.style.setProperty('--v', 0) })
      v.on('error', () => setState('idle'))
      v.on('volume-level', (x) => orb.current?.style.setProperty('--v', Math.min(1, x * 1.6)))
      v.on('message', (m) => {
        if (m.type === 'transcript' && m.transcriptType === 'final') {
          setLines((L) => [...L.slice(-5), { who: m.role, text: m.transcript }])
        }
      })
      vapi.current = v
    }
    vapi.current.start(ASSIST[botLang])
  }

  useEffect(() => () => vapi.current?.stop(), [])

  return (
    <div className="bot rv">
      <div className="bot-stage">
        <button ref={orb} className={'orb ' + state} onClick={start} disabled={!ready && state === 'idle'} aria-label={t.talk}>
          <span className="orb-core" />
          <span className="orb-ring" />
          <span className="orb-ring r2" />
          <span className="orb-label">{state === 'live' ? t.talking : state === 'connecting' ? t.connecting : t.talk}</span>
        </button>
      </div>
      <p className="print-only">
        <b>Live voice bot (EN + SK):</b> open {import.meta.env.VITE_SITE_URL || 'the website'} → Task 02 → “Talk to the bot”. Two Vapi assistants share the knowledge base below.
      </p>
      <div className="bot-side">
        <div className="bot-lang">
          <span>{t.voiceLang}</span>
          <div className="langs">
            {['en', 'sk'].map((l) => (
              <button key={l} className={botLang === l ? 'on' : ''} disabled={state !== 'idle'} onClick={() => setBotLang(l)}>
                {l === 'en' ? 'English' : 'Slovenčina'}
              </button>
            ))}
          </div>
        </div>
        <p className="note">{ready ? t.voiceNote : t.noKeys}</p>
        <div className="transcript">
          <small>{t.transcript}</small>
          {lines.length === 0 ? <p className="ph">—</p> : lines.map((l, i) => (
            <p key={i} className={l.who}><b>{l.who === 'user' ? '›' : '☀'}</b> {l.text}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
