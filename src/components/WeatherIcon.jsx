import { Cloud, CloudLightning, CloudRain, CloudSun, Sun } from 'lucide-react'

const ICONS = { sunny: Sun, partly: CloudSun, cloudy: Cloud, rain: CloudRain, storm: CloudLightning }
const TONES = { sunny: 'text-accent-500', partly: 'text-accent-500', cloudy: 'text-slate-500', rain: 'text-sky-600', storm: 'text-ai-600' }

export default function WeatherIcon({ condition, className = 'h-8 w-8' }) {
  const Icon = ICONS[condition] ?? Cloud
  return <Icon className={`${className} ${TONES[condition] ?? ''}`} aria-hidden />
}
