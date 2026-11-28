import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import L, { emojiIcon, TILE_ATTRIBUTION, TILE_URL } from './leafletSetup'
import { fmtBDT, pick } from '../../lib/format'

function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 9 })
    else if (points.length === 1) map.setView(points[0], 9)
  }, [map, points])
  return null
}

export default function ProductMap({ products }) {
  const { t, i18n } = useTranslation()
  const lang = i18n.language
  const points = products.map((p) => [p.lat, p.lng])
  return (
    <div className="relative isolate z-0 h-[28rem] overflow-hidden rounded-xl border border-slate-200 shadow-sm">
      <MapContainer center={[23.8, 90.4]} zoom={7} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <FitBounds points={points} />
        {products.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]} icon={emojiIcon(p.emoji)}>
            <Popup>
              <div className="space-y-1">
                <p className="font-bold">{pick(p, lang)}</p>
                <p>{fmtBDT(p.pricePerKg, lang)} / {t('units.kg')} · {t(`districts.${p.district}`)}</p>
                <Link to={`/business/products/${p.id}`} className="font-semibold text-brand-700 underline">{t('browse.viewDetails')}</Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
