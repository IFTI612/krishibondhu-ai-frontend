import { fmtBDT, fmtDateTime, fmtNum, pick } from './format'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

// Printable HTML order summary. Phase 2 backend: GET /api/orders/:id/contract (server-rendered PDF).
export function buildContractHtml(o, t, lang) {
  const row = (label, value) => `<tr><th>${esc(label)}</th><td>${esc(value)}</td></tr>`
  const party = (p) => `${esc(pick(p, lang))}<br><small>${esc(t(`districts.${p.district}`))} · ${esc(p.phone)}</small>`
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${esc(t('contract.title'))} ${esc(o.id.toUpperCase())}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap" rel="stylesheet">
<style>
  body{font-family:'Inter','Noto Sans Bengali',system-ui,sans-serif;color:#1e293b;max-width:780px;margin:32px auto;padding:0 24px;line-height:1.6}
  h1{color:#14532d;margin:0}h2{font-size:16px;color:#15803d;border-bottom:2px solid #bbf7d0;padding-bottom:4px;margin-top:28px}
  .brand{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #15803d;padding-bottom:12px}
  table{width:100%;border-collapse:collapse}th,td{text-align:start;padding:8px 10px;border-bottom:1px solid #e2e8f0;vertical-align:top}th{width:34%;color:#475569;font-weight:600}
  .total td{font-weight:700;font-size:18px;color:#14532d}.parties{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .box{border:1px solid #e2e8f0;border-radius:8px;padding:12px}.sign{display:grid;grid-template-columns:1fr 1fr;gap:48px;margin-top:56px}
  .sign div{border-top:1px solid #64748b;padding-top:6px;font-size:13px;color:#475569}.demo{margin-top:32px;font-size:12px;color:#92400e;background:#fef3c7;padding:8px 12px;border-radius:6px}
  button{margin-top:20px;padding:10px 18px;border:0;border-radius:8px;background:#15803d;color:#fff;font-size:14px;cursor:pointer}
  @media print{button{display:none}body{margin:0}}
</style></head><body>
<div class="brand"><div><h1>${esc(t('common.brand'))}</h1><div>${esc(t('common.tagline'))}</div></div>
<div style="text-align:end"><strong>${esc(t('contract.title'))}</strong><br>${esc(t('contract.number'))}: ${esc(o.id.toUpperCase())}<br>${esc(t('contract.date'))}: ${esc(fmtDateTime(o.createdAt, lang))}</div></div>
<h2>${esc(t('contract.parties'))}</h2>
<div class="parties"><div class="box"><strong>${esc(t('contract.seller'))}</strong><br>${party(o.farmer)}</div><div class="box"><strong>${esc(t('contract.buyer'))}</strong><br>${party(o.buyer)}</div></div>
<h2>${esc(t('contract.goods'))}</h2>
<table>${row(t('contract.item'), pick({ name: o.productName, nameBn: o.productNameBn }, lang))}${row(t('contract.quantity'), `${fmtNum(o.quantityKg, lang)} ${t('units.kg')}`)}${row(t('contract.unitPrice'), fmtBDT(o.pricePerKg, lang))}<tr class="total"><th>${esc(t('contract.total'))}</th><td>${esc(fmtBDT(o.total, lang))}</td></tr></table>
<h2>${esc(t('contract.payment'))}</h2>
<table>${row(t('contract.method'), o.paymentMethod ? t(`pay.methods.${o.paymentMethod}`) : '-')}${row(t('contract.escrowStatus'), t(`escrow.${o.escrow}`))}${row(t('contract.delivery'), o.address)}</table>
<h2>${esc(t('contract.terms'))}</h2>
<ol><li>${esc(t('contract.term1'))}</li><li>${esc(t('contract.term2'))}</li><li>${esc(t('contract.term3'))}</li></ol>
<div class="sign"><div>${esc(t('contract.signSeller'))}</div><div>${esc(t('contract.signBuyer'))}</div></div>
<p class="demo">${esc(t('contract.demo'))}</p>
<button onclick="window.print()">${esc(t('contract.print'))}</button>
</body></html>`
}

// Saves the contract as an .html file the buyer can open and print.
export function downloadContract(o, t, lang) {
  const blob = new Blob([buildContractHtml(o, t, lang)], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `contract-${o.id}.html`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
