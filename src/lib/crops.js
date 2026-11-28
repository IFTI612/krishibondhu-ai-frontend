// Maps a product crop key to the crop key used by the price series (rice varieties share one series).
export const PRICE_KEY = { potato: 'potato', tomato: 'tomato', brinjal: 'brinjal', onion: 'onion', 'aman-rice': 'rice', 'boro-rice': 'rice' }

export const todayIso = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
