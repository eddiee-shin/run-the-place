'use client'

import { useEffect, useRef } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

interface Location {
  id: string
  name: string
  lat: number
  lng: number
}

interface MapContainerProps {
  locations: Location[]
}

export default function MapContainer({ locations }: MapContainerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)

  useEffect(() => {
    if (!mapContainerRef.current) return

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11', // Dark style for premium look
      center: [144.9631, -37.8136], // Melbourne CBD
      zoom: 12,
      attributionControl: false
    })

    mapRef.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

    // Add markers for each location
    locations.forEach((loc) => {
      if (loc.lat && loc.lng) {
        new mapboxgl.Marker({ color: '#d4ff00' }) // Volt color
          .setLngLat([loc.lng, loc.lat])
          .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<h3>${loc.name}</h3>`))
          .addTo(mapRef.current!)
      }
    })

    return () => mapRef.current?.remove()
  }, [locations])

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/10">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  )
}
