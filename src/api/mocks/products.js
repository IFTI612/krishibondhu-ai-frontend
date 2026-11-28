import { dateOnly, daysAgo } from './time'
import { DISTRICTS } from './weather'

export const CROPS = {
  potato: { name: 'Potato', nameBn: 'আলু', category: 'vegetable', emoji: '🥔' },
  tomato: { name: 'Tomato', nameBn: 'টমেটো', category: 'vegetable', emoji: '🍅' },
  'aman-rice': { name: 'Aman Rice', nameBn: 'আমন ধান', category: 'grain', emoji: '🌾' },
  'boro-rice': { name: 'Boro Rice', nameBn: 'বোরো ধান', category: 'grain', emoji: '🌾' },
  brinjal: { name: 'Brinjal', nameBn: 'বেগুন', category: 'vegetable', emoji: '🍆' },
  mango: { name: 'Himsagar Mango', nameBn: 'হিমসাগর আম', category: 'fruit', emoji: '🥭' },
  onion: { name: 'Onion', nameBn: 'পেঁয়াজ', category: 'vegetable', emoji: '🧅' },
  chili: { name: 'Green Chili', nameBn: 'কাঁচা মরিচ', category: 'vegetable', emoji: '🌶️' },
  cauliflower: { name: 'Cauliflower', nameBn: 'ফুলকপি', category: 'vegetable', emoji: '🥦' },
  jute: { name: 'Jute', nameBn: 'পাট', category: 'fiber', emoji: '🌿' },
}

const FARMER_DISTRICT = { f1: 'Rajshahi', f2: 'Bogura', f3: 'Jessore' }

// Photos are emoji tiles for now (no external image dependency); `image` can hold a data URL or URL later.
const row = (n, crop, pricePerKg, quantityKg, farmerId, quality, harvestDaysAgo) => {
  const c = CROPS[crop]
  const district = FARMER_DISTRICT[farmerId]
  const g = DISTRICTS[district]
  const jitter = ((n * 37) % 100 - 50) / 1000
  return {
    id: `p${n}`, crop, name: c.name, nameBn: c.nameBn, category: c.category, emoji: c.emoji, image: null,
    pricePerKg, quantityKg, district,
    lat: +(g.lat + jitter).toFixed(4), lng: +(g.lng - jitter).toFixed(4),
    harvestDate: dateOnly(daysAgo(harvestDaysAgo)), createdAt: daysAgo(Math.max(0, harvestDaysAgo - 1)),
    farmerId, quality, status: 'active',
  }
}

const products = [
  row(1, 'potato', 32, 2000, 'f1', 'A', 3),
  row(2, 'tomato', 55, 800, 'f3', 'A', 2),
  row(3, 'aman-rice', 52, 5000, 'f1', 'A', 12),
  row(4, 'boro-rice', 48, 4000, 'f2', 'B', 20),
  row(5, 'brinjal', 60, 600, 'f2', 'A', 2),
  row(6, 'mango', 110, 1500, 'f1', 'A', 4),
  row(7, 'onion', 70, 3000, 'f3', 'B', 9),
  row(8, 'chili', 120, 300, 'f2', 'A', 1),
  row(9, 'cauliflower', 45, 700, 'f2', 'A', 2),
  row(10, 'jute', 95, 2500, 'f3', 'B', 15),
  row(11, 'potato', 30, 3500, 'f2', 'B', 5),
  row(12, 'tomato', 52, 500, 'f1', 'B', 3),
  row(13, 'brinjal', 58, 450, 'f3', 'A', 2),
  row(14, 'onion', 68, 2200, 'f1', 'A', 8),
]

export default products
