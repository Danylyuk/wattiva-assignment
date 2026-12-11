// All facts in FAQ are taken from wattiva.sk (pages: /save, /profit, /ako-zaregistrovat,
// /save/cennik-save, /profit/cennik-profit, /faq) — checked 27. 11. 2026.

// ---------- Task 1: sample lead list (fictional) ----------
// status: new | contacted | offer | signed | lost
// kwh = estimated annual surplus for PROFIT (kWh / year), null for SAVE
export const LEADS = [
  { id: 1,  name: 'KOFI s.r.o. (café chain)', region: 'Bratislava',       source: 'web',     date: '2026-10-06', product: 'SAVE',   status: 'signed',    kwh: null },
  { id: 2,  name: 'Ján Kováč · 7 kWp',         region: 'Trnava',           source: 'partner', date: '2026-10-09', product: 'PROFIT', status: 'signed',    kwh: 5400 },
  { id: 3,  name: 'HOLLEN s.r.o. (warehouse)', region: 'Nitra',            source: 'phone',   date: '2026-10-14', product: 'SAVE',   status: 'offer',     kwh: null },
  { id: 4,  name: 'Mária Horváthová · 10 kWp', region: 'Banská Bystrica',  source: 'web',     date: '2026-10-17', product: 'PROFIT', status: 'signed',    kwh: 7700 },
  { id: 5,  name: 'AgroDvor Senec · 30 kWp',   region: 'Bratislava',       source: 'partner', date: '2026-10-21', product: 'PROFIT', status: 'offer',     kwh: 23100 },
  { id: 6,  name: 'Peter Šimko',               region: 'Žilina',           source: 'web',     date: '2026-10-24', product: 'SAVE',   status: 'lost',      kwh: null },
  { id: 7,  name: 'Lucia Bieliková · 4 kWp',   region: 'Prešov',           source: 'phone',   date: '2026-10-29', product: 'PROFIT', status: 'lost',      kwh: 3100 },
  { id: 8,  name: 'Pekáreň Trnka s.r.o.',      region: 'Trnava',           source: 'partner', date: '2026-11-03', product: 'SAVE',   status: 'signed',    kwh: null },
  { id: 9,  name: 'Tomáš Baláž · 12 kWp',      region: 'Košice',           source: 'web',     date: '2026-11-10', product: 'PROFIT', status: 'contacted', kwh: 9200 },
  { id: 10, name: 'Fitness Zóna Martin',       region: 'Žilina',           source: 'phone',   date: '2026-11-18', product: 'SAVE',   status: 'new',       kwh: null },
]

// probability of closing used for the weighted PROFIT pipeline
export const STAGE_P = { new: 0.1, contacted: 0.25, offer: 0.5, signed: 1, lost: 0 }

// Typical share of yearly PV output per month in Slovakia (assumption, sums to 100 %)
export const PV_SEASON = [3, 5, 8, 11, 13, 13, 14, 12, 9, 6, 3, 3]

export function summarize(leads = LEADS) {
  const by = (key) => {
    const out = {}
    for (const l of leads) {
      const k = l[key]
      out[k] ??= { leads: 0, signed: 0, lost: 0 }
      out[k].leads++
      if (l.status === 'signed') out[k].signed++
      if (l.status === 'lost') out[k].lost++
    }
    for (const k in out) out[k].conv = out[k].signed / out[k].leads
    return out
  }
  const profit = leads.filter((l) => l.product === 'PROFIT')
  const signedKwh = profit.filter((l) => l.status === 'signed').reduce((s, l) => s + l.kwh, 0)
  const weightedKwh = profit.reduce((s, l) => s + l.kwh * STAGE_P[l.status], 0)
  const signed = leads.filter((l) => l.status === 'signed').length
  return {
    total: leads.length,
    signed,
    conv: signed / leads.length,
    bySource: by('source'),
    byProduct: by('product'),
    signedMWhYear: signedKwh / 1000,
    signedMWhMonth: signedKwh / 1000 / 12,
    forecastMWhMonth: weightedKwh / 1000 / 12,
    season: PV_SEASON.map((p) => ({ signed: (signedKwh / 1000) * p / 100, forecast: (weightedKwh / 1000) * p / 100 })),
  }
}

// ---------- Task 2: FAQ / bot knowledge base ----------
export const FAQ = [
  {
    q: { en: 'What is the difference between Wattiva SAVE and Wattiva PROFIT?', sk: 'Aký je rozdiel medzi Wattiva SAVE a Wattiva PROFIT?' },
    a: {
      en: 'SAVE is for people without their own panels: during sunny hours you buy shared solar surplus from the Wattiva sharing group for a fixed 99 €/MWh (excl. VAT) for all of 2027. PROFIT is for owners of a PV system: you sell your surplus into the group for a fixed 55 €/MWh for 2027. The last-minute prices apply if you register and sign by 30. 11. 2026.',
      sk: 'SAVE je pre tých, ktorí nemajú vlastné panely: počas slnečných hodín odoberáte zdieľané solárne prebytky zo skupiny Wattiva za fixných 99 €/MWh bez DPH na celý rok 2027. PROFIT je pre majiteľov fotovoltiky: svoje prebytky predávate do skupiny za fixných 55 €/MWh na rok 2027. Last minute ceny platia pri registrácii a podpise zmlúv do 30. 11. 2026.',
    },
  },
  {
    q: { en: 'Who is Wattiva PROFIT for?', sk: 'Pre koho je Wattiva PROFIT?' },
    a: {
      en: 'For households and companies that own a photovoltaic system and have surplus electricity. Instead of losing it, they sell it to members of the sharing group and get real money every month – and they can keep their virtual battery for whatever is not matched.',
      sk: 'Pre domácnosti a firmy s vlastnou fotovoltikou, ktorým vznikajú prebytky. Namiesto toho, aby prepadli, ich predajú členom skupiny zdieľania a každý mesiac dostanú reálne peniaze – a nespárovaný zvyšok môže ísť do ich virtuálnej batérie.',
    },
  },
  {
    q: { en: 'What do I need to register?', sk: 'Čo potrebujem na registráciu?' },
    a: {
      en: 'A smart meter (IMS) providing 15-minute data, the EIC code of your consumption point (it is on your electricity invoice), an e-mail address and your personal details as on your ID. For PROFIT you also need the EIC code of the production point, basic data about your PV system and your IBAN. Registration takes about 10 minutes online.',
      sk: 'Inteligentný merací systém (IMS) s 15-minútovými údajmi, EIC kód odberného miesta (nájdete ho na faktúre za elektrinu), e-mail a osobné údaje podľa občianskeho preukazu. Pri PROFIT ešte EIC kód výrobného miesta, údaje o fotovoltike a IBAN. Registrácia online trvá približne 10 minút.',
    },
  },
  {
    q: { en: 'Do I have to change my electricity supplier?', sk: 'Musím zmeniť dodávateľa elektriny?' },
    a: {
      en: 'No. Wattiva is an add-on to your existing contract. Your supplier keeps covering your night and winter consumption; Wattiva only covers the electricity that is actually matched with shared solar surplus.',
      sk: 'Nie. Wattiva je doplnok k vašej súčasnej zmluve. Váš dodávateľ naďalej kryje nočnú a zimnú spotrebu; Wattiva sa týka len elektriny, ktorá sa skutočne spáruje so zdieľaným solárnym prebytkom.',
    },
  },
  {
    q: { en: 'Do I need to sign anything?', sk: 'Musím niečo podpisovať?' },
    a: {
      en: 'Yes. Registration ends with an electronic signature of two documents, done with a mouse or finger right in the app: the Contract on Securing Electricity Sharing and a Power of Attorney that lets Wattiva handle the OKTE/EDC formalities for you. There is no lock-in and no fee – you can leave at any time.',
      sk: 'Áno. Registrácia sa končí elektronickým podpisom dvoch dokumentov, myšou alebo prstom priamo v aplikácii: Zmluvy o zabezpečení zdieľania elektriny a Splnomocnenia, ktoré Wattive umožní vybaviť úkony v OKTE/EDC za vás. Bez viazanosti a bez poplatku – odísť môžete kedykoľvek.',
    },
    critical: true,
  },
  {
    q: { en: 'Are there any fees?', sk: 'Platím nejaké poplatky?' },
    a: {
      en: 'There is no registration or monthly fee. With SAVE you pay only for electricity actually shared to you; distribution charges stay with your distributor and supplier. With PROFIT there is no fee and no deduction from your reward.',
      sk: 'Za registráciu ani členstvo sa neplatí mesačný poplatok. Pri SAVE platíte len za skutočne zdieľanú elektrinu; distribučné poplatky zostávajú podľa distribútora a dodávateľa. Pri PROFIT sa neúčtuje poplatok ani zrážka z odmeny.',
    },
  },
  {
    q: { en: 'What if there is not enough solar electricity at that moment?', sk: 'Čo ak v danom čase nie je dosť solárnej elektriny?' },
    a: {
      en: 'Your consumption is always covered. Anything that cannot be matched with shared surplus in the same 15-minute interval is supplied by your current supplier under your existing contract.',
      sk: 'Vaša spotreba je vždy zabezpečená. Čo sa nedá spárovať so zdieľaným prebytkom v rovnakom 15-minútovom intervale, dodá váš súčasný dodávateľ podľa vašej zmluvy.',
    },
  },
  {
    q: { en: 'How long does activation take?', sk: 'Ako dlho trvá aktivácia?' },
    a: {
      en: 'SAVE is usually active within a week – often within 3 working days. PROFIT takes about 4 to 5 weeks, because OKTE (the national Energy Data Centre, EDC) must approve the production point. Wattiva handles all of it for you.',
      sk: 'SAVE býva aktívna do týždňa – často už do 3 pracovných dní. PROFIT trvá približne 4 až 5 týždňov, pretože výrobné miesto musí schváliť OKTE (Energetické dátové centrum, EDC). Všetko vybaví Wattiva za vás.',
    },
  },
  {
    q: { en: 'Can I keep my virtual battery with PROFIT?', sk: 'Môžem si pri PROFIT ponechať virtuálnu batériu?' },
    a: {
      en: 'Yes, in most cases. Your surplus goes to the Wattiva group first; once current demand is met, the rest goes to your virtual battery. Whether both can run together depends on your supplier\'s terms – customers of Greenlogy and Magna have specific conditions, so please check them.',
      sk: 'Áno, vo väčšine prípadov. Prebytky idú najprv do skupiny Wattiva; keď sa aktuálne potreby naplnia, zvyšok ide do virtuálnej batérie. Súbeh závisí od podmienok vášho dodávateľa – klienti Greenlogy a Magna majú špecifické podmienky, preto si ich preverte.',
    },
  },
  {
    q: { en: 'When do I get paid for PROFIT, and is it taxed?', sk: 'Kedy dostanem odmenu za PROFIT a zdaňuje sa?' },
    a: {
      en: 'Rewards are calculated monthly from final OKTE EDC data and paid within 30 days of the statement to the account in your contract. For households, income up to 500 € a year (roughly 9 MWh at 55 €/MWh) is tax-free; only the amount above that is taxed. This is general information, not tax advice.',
      sk: 'Odmena sa vyhodnocuje mesačne z finálnych údajov OKTE EDC a vypláca sa do 30 dní od vyúčtovania na účet uvedený v zmluve. Pri domácnosti je príjem do 500 € ročne (približne 9 MWh pri 55 €/MWh) oslobodený od dane; zdaňuje sa len suma nad tento limit. Ide o všeobecnú informáciu, nie daňové poradenstvo.',
    },
  },
]

// questions the bot must answer correctly before every release (regression set)
export const TESTSET = [
  { q: 'Do I need to sign anything for SAVE?', must: 'yes – contract + power of attorney, e-signature' },
  { q: 'Is it free?', must: 'no monthly/registration fee; pay only for shared electricity' },
  { q: 'Will I lose my supplier?', must: 'no – add-on to existing contract' },
  { q: 'I have no smart meter.', must: 'IMS required – explain how to get one / hand over' },
  { q: 'What is the price for 2028?', must: 'say only 2027 prices are published – offer a human' },
]
