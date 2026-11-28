import { daysAgo, dateOnly } from './time'

export const DISTRICTS = {
  Rajshahi: { lat: 24.3745, lng: 88.6042 },
  Bogura: { lat: 24.8465, lng: 89.3773 },
  Jessore: { lat: 23.1634, lng: 89.2182 },
  Dhaka: { lat: 23.8103, lng: 90.4125 },
  Chattogram: { lat: 22.3569, lng: 91.7832 },
  Rangpur: { lat: 25.7439, lng: 89.2752 },
}

// 5 days per district: [tempMax C, tempMin C, rain %, condition, humidity %, wind km/h]
const BASE = {
  Rajshahi: [[27, 15, 10, 'sunny', 55, 8], [28, 16, 15, 'partly', 58, 10], [26, 19, 85, 'rain', 88, 18], [25, 18, 60, 'rain', 82, 14], [27, 17, 20, 'partly', 65, 9]],
  Bogura: [[27, 16, 10, 'sunny', 58, 8], [27, 17, 20, 'partly', 62, 10], [25, 19, 80, 'rain', 87, 17], [24, 18, 55, 'cloudy', 80, 13], [26, 17, 15, 'partly', 64, 9]],
  Jessore: [[29, 18, 15, 'partly', 62, 9], [30, 19, 20, 'partly', 66, 11], [27, 21, 75, 'rain', 90, 20], [26, 20, 65, 'rain', 85, 16], [28, 19, 25, 'cloudy', 70, 10]],
  Dhaka: [[29, 19, 10, 'sunny', 60, 9], [30, 20, 15, 'partly', 63, 10], [28, 22, 70, 'rain', 86, 19], [27, 21, 50, 'cloudy', 80, 14], [29, 20, 20, 'partly', 66, 9]],
  Chattogram: [[30, 21, 20, 'partly', 68, 12], [30, 22, 30, 'cloudy', 72, 14], [28, 23, 90, 'storm', 92, 27], [27, 22, 70, 'rain', 88, 22], [29, 22, 30, 'cloudy', 74, 13]],
  Rangpur: [[25, 12, 5, 'sunny', 52, 7], [26, 13, 10, 'sunny', 54, 8], [24, 15, 45, 'cloudy', 72, 12], [23, 14, 30, 'cloudy', 70, 11], [25, 13, 10, 'partly', 58, 8]],
}

export const forecasts = Object.fromEntries(
  Object.entries(BASE).map(([district, rows]) => [
    district,
    rows.map(([tempMax, tempMin, rainChance, condition, humidity, wind], i) => ({
      date: dateOnly(daysAgo(-i)), tempMax, tempMin, rainChance, condition, humidity, wind,
    })),
  ]),
)
