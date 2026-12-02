// Phase 2: POST /api/disease/detect (multipart image), GET /api/disease/history, POST /api/disease/history
import { delay, currentUser } from './client'
import { db, persist } from './mockStore'
import diseases from '../mocks/diseases'

const hash = (s) => {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0
  return h
}
const clamp = (n) => Math.max(40, Math.min(98, n))

// Deterministic mock: same file name + size always gives the same result, so demos are repeatable.
export async function detectDisease(file) {
  await delay(2500)
  const name = (file?.name ?? '').toLowerCase()
  const h = hash(`${file?.name}|${file?.size}`)
  const hinted = diseases.findIndex((d) => d.hints.some((w) => name.includes(w)))
  const idx = hinted >= 0 ? hinted : h % diseases.length
  const top = diseases[idx]
  const confidence = clamp(top.baseConfidence + (h % 7) - 3)
  const rest = 100 - confidence
  const pick = (d, c) => ({ key: d.key, name: d.name, nameBn: d.nameBn, emoji: d.emoji, confidence: c })
  const { hints, baseConfidence, ...disease } = top
  return {
    id: `scan-${Date.now().toString(36)}`, fileName: file?.name ?? 'photo', scannedAt: new Date().toISOString(),
    confidence, lowConfidence: confidence < 60, disease,
    predictions: [
      pick(top, confidence),
      pick(diseases[(idx + 1) % diseases.length], Math.round(rest * 0.6)),
      pick(diseases[(idx + 2) % diseases.length], Math.round(rest * 0.25)),
    ],
  }
}

export async function getScanHistory() {
  await delay(400)
  return db.scans.filter((s) => s.farmerId === currentUser()?.id).sort((a, b) => b.scannedAt.localeCompare(a.scannedAt))
}

export async function saveScan(result, thumb = null) {
  await delay(300)
  const d = result.disease
  const entry = {
    id: result.id, key: d.key, name: d.name, nameBn: d.nameBn, emoji: d.emoji,
    confidence: result.confidence, severity: d.severity, scannedAt: result.scannedAt, thumb, farmerId: currentUser()?.id,
  }
  db.scans = [entry, ...db.scans.filter((s) => s.id !== entry.id)]
  persist()
  return entry
}
