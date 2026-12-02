// Phase 2: GET /api/products, GET /api/products/:id, POST /api/products, GET /api/farmers/me/products,
//          PATCH /api/products/:id, DELETE /api/products/:id, GET /api/crops
import { delay, currentUser } from './client'
import { db, persist } from './mockStore'
import { CROPS } from '../mocks/products'
import { DISTRICTS } from '../mocks/weather'

const withFarmer = (p) => {
  const f = db.users.find((u) => u.id === p.farmerId)
  const farmer = f && { id: f.id, name: f.name, nameBn: f.nameBn, verified: f.verified, trustScore: f.trustScore, district: f.district, avatar: f.avatar, phone: f.phone }
  return { ...p, farmer }
}

export async function getCropCatalog() {
  await delay(150)
  return Object.entries(CROPS).map(([key, c]) => ({ key, ...c }))
}

export async function getProducts({ q = '', category, location, minPrice, maxPrice, verifiedOnly = false, sort = 'newest' } = {}) {
  await delay()
  const needle = q.trim().toLowerCase()
  let list = db.products.filter((p) => p.status === 'active' && p.quantityKg > 0).map(withFarmer)
  if (needle) list = list.filter((p) => [p.name, p.nameBn, p.district].some((s) => s.toLowerCase().includes(needle)))
  if (category) list = list.filter((p) => p.category === category)
  if (location) list = list.filter((p) => p.district === location)
  if (minPrice != null) list = list.filter((p) => p.pricePerKg >= minPrice)
  if (maxPrice != null) list = list.filter((p) => p.pricePerKg <= maxPrice)
  if (verifiedOnly) list = list.filter((p) => p.farmer?.verified)
  const sorters = {
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    priceAsc: (a, b) => a.pricePerKg - b.pricePerKg,
    priceDesc: (a, b) => b.pricePerKg - a.pricePerKg,
  }
  return list.sort(sorters[sort] ?? sorters.newest)
}

export async function getProduct(id) {
  await delay(400)
  const p = db.products.find((x) => x.id === id)
  if (!p) throw new Error('Product not found')
  return withFarmer(p)
}

export async function getMyProducts() {
  await delay()
  const me = currentUser()
  return db.products.filter((p) => p.farmerId === me?.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// data: { crop, quantityKg, pricePerKg, harvestDate, district, quality, image (data URL or null) }
export async function addProduct(data) {
  await delay(800)
  const crop = CROPS[data.crop]
  const geo = DISTRICTS[data.district]
  if (!crop || !geo) throw new Error('Invalid crop or district')
  if (!(data.quantityKg > 0) || !(data.pricePerKg > 0)) throw new Error('Quantity and price must be positive')
  const jitter = (Math.random() - 0.5) * 0.04
  const product = {
    id: `p-${Date.now().toString(36)}`, crop: data.crop, name: crop.name, nameBn: crop.nameBn, category: crop.category, emoji: crop.emoji,
    image: data.image ?? null, pricePerKg: Number(data.pricePerKg), quantityKg: Number(data.quantityKg), district: data.district,
    lat: +(geo.lat + jitter).toFixed(4), lng: +(geo.lng - jitter).toFixed(4),
    harvestDate: data.harvestDate, createdAt: new Date().toISOString(), farmerId: currentUser().id, quality: data.quality, status: 'active',
  }
  db.products.unshift(product)
  persist()
  return product
}

// patch can include { pricePerKg, quantityKg, quality, status: 'active' | 'paused' }
export async function updateProduct(id, patch) {
  await delay(400)
  const p = db.products.find((x) => x.id === id && x.farmerId === currentUser()?.id)
  if (!p) throw new Error('Product not found')
  Object.assign(p, patch)
  persist()
  return { ...p }
}

export async function deleteProduct(id) {
  await delay(400)
  const i = db.products.findIndex((x) => x.id === id && x.farmerId === currentUser()?.id)
  if (i < 0) throw new Error('Product not found')
  db.products.splice(i, 1)
  persist()
  return { id }
}
