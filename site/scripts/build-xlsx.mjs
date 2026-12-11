// Builds public/wattiva-leads.xlsx — lead list + live summary (real formulas, works in Excel and Google Sheets)
import ExcelJS from 'exceljs'
import { LEADS, STAGE_P, PV_SEASON } from '../src/data.js'

const wb = new ExcelJS.Workbook()
wb.creator = 'Dmytro Danyliuk'
const ink = 'FF0E0D0B', sun = 'FFFFD23F', paper = 'FFF4F1EA'
const head = (row) => row.eachCell((c) => {
  c.font = { bold: true, color: { argb: ink } }
  c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sun } }
  c.alignment = { vertical: 'middle' }
})

// ---- Leads
const L = wb.addWorksheet('Leads', { views: [{ state: 'frozen', ySplit: 1 }] })
L.columns = [
  { header: 'ID', key: 'id', width: 6 },
  { header: 'Lead', key: 'name', width: 30 },
  { header: 'Region', key: 'region', width: 18 },
  { header: 'Source', key: 'source', width: 12 },
  { header: 'Contact date', key: 'date', width: 14 },
  { header: 'Product', key: 'product', width: 10 },
  { header: 'Status', key: 'status', width: 12 },
  { header: 'PROFIT surplus kWh/yr', key: 'kwh', width: 22 },
  { header: 'Stage probability', key: 'p', width: 17 },
  { header: 'Weighted kWh/yr', key: 'w', width: 17 },
]
head(L.getRow(1))
const SRC = { web: 'Website', partner: 'Partner', phone: 'Phone call' }
const cap = (s) => s[0].toUpperCase() + s.slice(1)
LEADS.forEach((l, i) => {
  const r = i + 2
  L.addRow({ id: l.id, name: l.name, region: l.region, source: SRC[l.source], date: new Date(l.date), product: l.product, status: cap(l.status), kwh: l.kwh ?? '' })
  L.getCell(`I${r}`).value = { formula: `IFERROR(VLOOKUP(G${r},Assumptions!$A$3:$B$7,2,FALSE),0)` }
  L.getCell(`J${r}`).value = { formula: `IF(H${r}="",0,H${r}*I${r})` }
})
L.getColumn('date').numFmt = 'dd.mm.yyyy'
L.getColumn('kwh').numFmt = '#,##0'
L.getColumn('p').numFmt = '0%'
L.getColumn('w').numFmt = '#,##0'
L.autoFilter = 'A1:J1'

// ---- Assumptions
const A = wb.addWorksheet('Assumptions')
A.getCell('A1').value = 'Pipeline weights (probability of signing)'; A.getCell('A1').font = { bold: true }
A.getRow(2).values = ['Status', 'Probability']; head(A.getRow(2))
Object.entries(STAGE_P).forEach(([k, v], i) => { A.getRow(3 + i).values = [cap(k), v]; A.getCell(`B${3 + i}`).numFmt = '0%' })
A.getCell('D1').value = 'Typical monthly share of PV output in Slovakia'; A.getCell('D1').font = { bold: true }
A.getRow(2).getCell(4).value = 'Month'; A.getRow(2).getCell(5).value = 'Share'
;['D2', 'E2'].forEach((a) => { const c = A.getCell(a); c.font = { bold: true }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: sun } } })
const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
PV_SEASON.forEach((p, i) => { A.getCell(`D${3 + i}`).value = M[i]; A.getCell(`E${3 + i}`).value = p / 100; A.getCell(`E${3 + i}`).numFmt = '0%' })
A.columns.forEach((c) => { c.width = 16 }); A.getColumn(1).width = 14; A.getColumn(4).width = 10

// ---- Summary
const S = wb.addWorksheet('Summary')
S.columns = [{ width: 26 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 14 }]
S.getCell('A1').value = 'Wattiva — sales overview (sample data)'; S.getCell('A1').font = { bold: true, size: 14 }
S.getCell('A2').value = 'Conversion = signed ÷ all leads in segment. All numbers are live formulas over the Leads sheet.'
S.getCell('A2').font = { italic: true, color: { argb: 'FF8A857C' } }

const block = (row, title, col, values) => {
  S.getRow(row).values = [title, 'Leads', 'Signed', 'Lost', 'Conversion']; head(S.getRow(row))
  values.forEach((v, i) => {
    const r = row + 1 + i
    S.getCell(`A${r}`).value = v
    S.getCell(`B${r}`).value = { formula: `COUNTIF(Leads!${col}:${col},A${r})` }
    S.getCell(`C${r}`).value = { formula: `COUNTIFS(Leads!${col}:${col},A${r},Leads!G:G,"Signed")` }
    S.getCell(`D${r}`).value = { formula: `COUNTIFS(Leads!${col}:${col},A${r},Leads!G:G,"Lost")` }
    S.getCell(`E${r}`).value = { formula: `IFERROR(C${r}/B${r},0)` }; S.getCell(`E${r}`).numFmt = '0%'
  })
  return row + values.length + 2
}
let r = block(4, 'By source', 'D', ['Website', 'Partner', 'Phone call'])
r = block(r, 'By product', 'F', ['SAVE', 'PROFIT'])

S.getRow(r).values = ['PROFIT volume', 'MWh / year', 'MWh / month']; head(S.getRow(r))
S.getCell(`A${r + 1}`).value = 'Signed'
S.getCell(`B${r + 1}`).value = { formula: 'SUMIFS(Leads!H:H,Leads!F:F,"PROFIT",Leads!G:G,"Signed")/1000' }
S.getCell(`C${r + 1}`).value = { formula: `B${r + 1}/12` }
S.getCell(`A${r + 2}`).value = 'Signed + weighted pipeline'
S.getCell(`B${r + 2}`).value = { formula: 'SUM(Leads!J:J)/1000' }
S.getCell(`C${r + 2}`).value = { formula: `B${r + 2}/12` }
;[`B${r + 1}`, `C${r + 1}`, `B${r + 2}`, `C${r + 2}`].forEach((a) => { S.getCell(a).numFmt = '0.00' })
const sr = r + 4
S.getRow(sr).values = ['Month (seasonal)', 'Signed MWh', 'Forecast MWh']; head(S.getRow(sr))
M.forEach((m, i) => {
  const rr = sr + 1 + i
  S.getCell(`A${rr}`).value = m
  S.getCell(`B${rr}`).value = { formula: `$B$${r + 1}*Assumptions!E${3 + i}` }
  S.getCell(`C${rr}`).value = { formula: `$B$${r + 2}*Assumptions!E${3 + i}` }
  S.getCell(`B${rr}`).numFmt = '0.00'; S.getCell(`C${rr}`).numFmt = '0.00'
})
const kr = sr + 15
S.getCell(`A${kr}`).value = 'Key metric'; S.getCell(`A${kr}`).font = { bold: true }
S.getCell(`A${kr + 1}`).value = 'Signed MWh per channel — not lead count. Wattiva earns on every MWh actually shared, so volume by source shows which channel really grows the group.'
wb.views = [{ activeTab: 2 }]
wb.worksheets.forEach((ws) => { ws.properties.tabColor = { argb: sun } })

await wb.xlsx.writeFile(new URL('../public/wattiva-leads.xlsx', import.meta.url).pathname)
console.log('xlsx written')
