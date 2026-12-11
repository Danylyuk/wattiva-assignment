import { useMemo, useState } from 'react'
import { useLang, T, EMAIL } from '../i18n'
import { LEADS, FAQ, summarize } from '../data'
import VoiceBot from './VoiceBot'

const pct = (x) => Math.round(x * 100) + ' %'
const fmt = (x, d = 1) => x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })

// Two-tone giant heading, each line masked for the reveal animation
export function Big({ lines, accent = 1, className = '' }) {
  return (
    <h2 className={'big ' + className}>
      {lines.map((l, i) => (
        <span className="ln" key={i}><span className={i === accent ? 'acc' : ''}>{l}</span></span>
      ))}
    </h2>
  )
}

export function Nav({ onLang }) {
  const { lang } = useLang()
  const t = T[lang]
  const [open, setOpen] = useState(false)
  const go = (id) => { setOpen(false); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <>
      <header className="nav">
        <button className="brand" onClick={() => go('top')} aria-label="Top">
          <span>DMYTRO</span><span>DANYLIUK</span>
        </button>
        <div className="nav-mid">{t.meta}</div>
        <div className="nav-r">
          <div className="langs" role="group" aria-label="Language">
            {['en', 'sk'].map((l) => (
              <button key={l} className={lang === l ? 'on' : ''} onClick={() => onLang(l)}>{l.toUpperCase()}</button>
            ))}
          </div>
          <button className={'burger' + (open ? ' x' : '')} onClick={() => setOpen(!open)} aria-label="Menu"><i /><i /></button>
        </div>
      </header>
      <nav className={'menu' + (open ? ' open' : '')} aria-hidden={!open}>
        {[['t1', t.nav.data, '01'], ['t2', t.nav.bot, '02'], ['t3', t.nav.mail, '03'], ['ai', t.nav.ai, '04'], ['about', t.nav.about, '05']].map(([id, label, n]) => (
          <button key={id} onClick={() => go(id)}><small>{n}</small>{label}</button>
        ))}
      </nav>
    </>
  )
}

export function Hero() {
  const { lang } = useLang()
  const h = T[lang].hero
  return (
    <section className="hero" id="top">
      <p className="kicker rv">{h.kicker}</p>
      <h1 className="hero-h">
        <span className="ln"><span>{h.l1a} </span><span className="acc">{h.l1b}</span></span>
        <span className="ln"><span>{h.l2a} </span><span className="acc">{h.l2b}</span></span>
        <span className="ln"><span>{h.l3a} </span><span className="acc">{h.l3b}</span></span>
      </h1>
      <div className="hero-foot">
        <span className="hint">☀ {h.hint}</span>
        <span className="scroll">{h.scroll}<i /></span>
      </div>
    </section>
  )
}

export function Marquee() {
  const { lang } = useLang()
  const items = T[lang].marquee
  const row = [...items, ...items]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="mq-track">{row.map((x, i) => <span key={i}>{x}<b>✺</b></span>)}</div>
    </div>
  )
}

function Bars({ title, data, labels, note }) {
  return (
    <div className="card bars rv">
      <h4>{title}</h4>
      {Object.entries(data).map(([k, v]) => (
        <div className="bar" key={k}>
          <div className="bar-top"><span>{labels?.[k] ?? k}</span><b>{pct(v.conv)}</b></div>
          <div className="bar-track"><div className="bar-fill" style={{ '--w': v.conv }} /></div>
          <small>{v.signed} / {v.leads}</small>
        </div>
      ))}
      {note && <p className="note">{note}</p>}
    </div>
  )
}

function Season({ s, t }) {
  const max = Math.max(...s.season.map((x) => x.forecast))
  const W = 560, H = 190, bw = W / 12
  return (
    <div className="card season rv">
      <h4>{t.mwhTitle}</h4>
      <div className="mwh">
        <div><strong className="count" data-to={s.signedMWhMonth}>{fmt(s.signedMWhMonth, 2)}</strong><span>{t.mwhSigned}</span></div>
        <div><strong className="count gold" data-to={s.forecastMWhMonth}>{fmt(s.forecastMWhMonth, 2)}</strong><span>{t.mwhForecast}</span></div>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="season-svg">
        {s.season.map((m, i) => {
          const hf = (m.forecast / max) * H, hs = (m.signed / max) * H
          return (
            <g key={i} transform={`translate(${i * bw},0)`}>
              <rect className="sb-f" x={bw * 0.18} y={H - hf} width={bw * 0.64} height={hf} rx="6" />
              <rect className="sb-s" x={bw * 0.18} y={H - hs} width={bw * 0.64} height={hs} rx="6" />
              <text x={bw / 2} y={H + 18}>{t.months[i]}</text>
            </g>
          )
        })}
      </svg>
      <p className="note">{t.mwhNote}</p>
    </div>
  )
}

export function Task1() {
  const { lang } = useLang()
  const t = T[lang].t1
  const s = useMemo(() => summarize(), [])
  return (
    <section className="sec" id="t1">
      <div className="sec-head">
        <span className="tag rv">{t.tag}</span>
        <Big lines={t.title} />
        <p className="lead rv">{t.lead}</p>
      </div>

      <div className="card table-card rv">
        <div className="card-h"><h4>{t.tableTitle}</h4>
          <div className="dl">
            <a className="btn ghost" href="./wattiva-leads.xlsx" download>{t.download} ↓</a>
          </div>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr>{t.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {LEADS.map((l) => (
                <tr key={l.id} className="row">
                  <td className="nm">{l.name}</td>
                  <td>{l.region}</td>
                  <td>{t.source[l.source]}</td>
                  <td className="mono">{l.date.split('-').reverse().join('. ')}</td>
                  <td><span className={'pill ' + l.product.toLowerCase()}>{l.product}</span></td>
                  <td><span className={'st ' + l.status}>{t.status[l.status]}</span></td>
                  <td className="mono r">{l.kwh ? l.kwh.toLocaleString('sk-SK') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid3">
        <Bars title={t.convSource} data={s.bySource} labels={t.source} note={t.convNote} />
        <Bars title={t.convProduct} data={s.byProduct} />
        <div className="card insights rv">
          <h4>Insights</h4>
          <ol>{t.insights.map((x, i) => <li key={i}>{x}</li>)}</ol>
        </div>
      </div>

      <Season s={s} t={t} />

      <div className="kpi rv">
        <span className="tag">{t.kpiTitle}</span>
        <p className="kpi-big">{t.kpi}</p>
        <p className="kpi-text">{t.kpiText}</p>
      </div>
    </section>
  )
}

export function Task2() {
  const { lang } = useLang()
  const t = T[lang].t2
  const [open, setOpen] = useState(4)
  return (
    <section className="sec" id="t2">
      <div className="sec-head">
        <span className="tag rv">{t.tag}</span>
        <Big lines={t.title} />
        <p className="lead rv">{t.lead}</p>
      </div>

      <VoiceBot />

      <div className="faq rv">
        <h4>{t.faqTitle}</h4>
        {FAQ.map((f, i) => (
          <div className={'qa' + (open === i ? ' open' : '') + (f.critical ? ' crit' : '')} key={i}>
            <button onClick={() => setOpen(open === i ? -1 : i)}>
              <span className="qn">{String(i + 1).padStart(2, '0')}</span>
              <span className="qq">{f.q[lang]}</span>
              {f.critical && <span className="badge">{t.critical}</span>}
              <span className="pm" />
            </button>
            <div className="ans"><div><p>{f.a[lang]}</p></div></div>
          </div>
        ))}
      </div>

      <div className="card root rv">
        <span className="tag">{t.rootTitle}</span>
        <p>{t.root}</p>
      </div>

      <div className="grid2">
        <div className="steps rv">
          <h4>{t.buildTitle}</h4>
          {t.build.map(([a, b], i) => <div className="step" key={i}><b>{a}</b><p>{b}</p></div>)}
        </div>
        <div className="steps rv">
          <h4>{t.qualityTitle}</h4>
          {t.quality.map(([a, b], i) => <div className="step" key={i}><b>{a}</b><p>{b}</p></div>)}
        </div>
      </div>
    </section>
  )
}

export function Task3() {
  const { lang } = useLang()
  const t = T[lang].t3
  const e = EMAIL[lang]
  const words = e.body.join(' ').split(/\s+/).filter(Boolean).length
  return (
    <section className="sec" id="t3">
      <div className="sec-head">
        <span className="tag rv">{t.tag}</span>
        <Big lines={t.title} />
        <p className="lead rv">{t.lead}</p>
      </div>
      <article className="letter rv">
        <div className="letter-h">
          <span>{t.subject}:</span> <b>{e.subject}</b>
          <span className="wc">{words} {t.words}</span>
        </div>
        <div className="letter-b">
          {e.body.map((p, i) => <p key={i} className="lp">{p}</p>)}
        </div>
      </article>
    </section>
  )
}

export function AIUsage() {
  const { lang } = useLang()
  const t = T[lang].ai
  return (
    <section className="sec" id="ai">
      <div className="sec-head">
        <span className="tag rv">{t.tag}</span>
        <Big lines={t.title} />
      </div>
      <div className="ai-tbl rv">
        <div className="ai-row head">{t.cols.map((c) => <span key={c}>{c}</span>)}</div>
        {t.rows.map((r, i) => <div className="ai-row" key={i}>{r.map((c, j) => <span key={j}>{c}</span>)}</div>)}
      </div>
      <p className="principle rv">{t.principle}</p>
    </section>
  )
}

export function About() {
  const { lang } = useLang()
  const t = T[lang].about
  return (
    <section className="sec about" id="about">
      <Big lines={t.title} accent={1} className="huge" />
      <p className="lead rv">{t.text}</p>
      <div className="about-cta rv">
        <a className="btn sun" href="mailto:isparksg@gmail.com">{t.cta} →</a>
        <a className="btn ghost" href="tel:+421915949981">+421 915 949 981</a>
        <a className="btn ghost" href="./wattiva-assignment-dmytro-danyliuk.pdf" download>{t.pdf} ↓</a>
      </div>
      <footer className="foot">
        <span>© 2026 Dmytro Danyliuk</span>
        <span>{t.footer}</span>
      </footer>
    </section>
  )
}
