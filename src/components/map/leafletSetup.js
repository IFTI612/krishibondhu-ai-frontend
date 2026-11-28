// Leaflet needs its CSS and a fix for the default marker icons (bundlers break the auto-detected image paths).
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({ iconUrl, iconRetinaUrl, shadowUrl })

export const emojiIcon = (emoji) =>
  L.divIcon({ html: `<span class="kb-pin">${emoji}</span>`, className: 'kb-pin-wrap', iconSize: [36, 36], iconAnchor: [18, 18], popupAnchor: [0, -18] })

export const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
export default L
