import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L, { emojiIcon, TILE_ATTRIBUTION, TILE_URL } from '../map/leafletSetup'
import { arcPoint, routePoints } from '../../lib/geo'

const SEGMENTS = 60

function FitRoute({ points }) {
  const map = useMap()
  useEffect(() => { map.fitBounds(L.latLngBounds(points), { padding: [48, 48] }) }, [map, points])
  return null
}

// Origin, destination, route polyline (travelled part solid, remaining part dashed) and a moving vehicle.
export default function TrackingMap({ order, progress, showVehicle }) {
  const { t } = useTranslation()
  const { origin, destination } = order.route
  const full = useMemo(() => routePoints(origin, destination, SEGMENTS), [origin, destination])
  const cut = Math.round(progress * SEGMENTS)
  const vehicle = arcPoint(origin, destination, progress)
  const ends = useMemo(() => [[origin.lat, origin.lng], [destination.lat, destination.lng]], [origin, destination])

  return (
    <div className="relative isolate z-0 h-80 overflow-hidden rounded-xl border border-slate-200 sm:h-96">
      <MapContainer center={ends[0]} zoom={7} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} />
        <FitRoute points={ends} />
        <Polyline positions={full} pathOptions={{ color: '#94a3b8', weight: 4, dashArray: '8 8' }} />
        {cut > 0 && <Polyline positions={[...full.slice(0, cut + 1), vehicle]} pathOptions={{ color: '#15803d', weight: 5 }} />}
        <Marker position={ends[0]} icon={emojiIcon('🧑‍🌾')}><Popup>{t('tracking.from')}: {t(`districts.${origin.name}`, origin.name)}</Popup></Marker>
        <Marker position={ends[1]} icon={emojiIcon('🏬')}><Popup>{t('tracking.to')}: {destination.name}</Popup></Marker>
        {showVehicle && <Marker position={vehicle} icon={emojiIcon('🚚')} zIndexOffset={1000}><Popup>{t(`status.${order.status}`)}</Popup></Marker>}
      </MapContainer>
    </div>
  )
}
