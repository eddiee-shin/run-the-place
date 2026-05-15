'use client'

import { useEffect, useRef, useCallback } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

export interface Target {
  id: string
  name: string
  slug: string
  description: string
  category: string
  address: string
  lat: number
  lng: number
  goal_distance_km: number
  reward_name: string
}

export interface SpotKing {
  targetId: string
  avatar: string
  name: string
}

interface DiscoverMapProps {
  targets: Target[]
  userLocation: { lat: number; lng: number } | null
  selectedTargetId?: string | null
  onMarkerClick?: (target: Target) => void
}

const MELBOURNE_CENTER = { lng: 144.9631, lat: -37.8136 }

export default function DiscoverMap({ targets, userLocation, selectedTargetId, onMarkerClick }: DiscoverMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const markersRef = useRef<Map<string, mapboxgl.Marker>>(new Map())

  const initMap = useCallback(() => {
    if (!mapContainerRef.current || mapRef.current) return

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

    const center = userLocation
      ? [userLocation.lng, userLocation.lat] as [number, number]
      : [MELBOURNE_CENTER.lng, MELBOURNE_CENTER.lat] as [number, number]

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center,
      zoom: 13,
      attributionControl: false,
    })
    mapRef.current = map

    map.on('load', () => {
      // User location marker
      if (userLocation) {
        const el = document.createElement('div')
        el.innerHTML = `
          <div style="position:relative;width:18px;height:18px;">
            <div style="position:absolute;inset:-8px;border-radius:50%;background:rgba(66,133,244,0.15);animation:locPulse 2s ease-in-out infinite;"></div>
            <div style="width:18px;height:18px;background:#4285F4;border-radius:50%;border:3px solid white;box-shadow:0 0 8px rgba(66,133,244,0.5);"></div>
          </div>`
        new mapboxgl.Marker({ element: el })
          .setLngLat([userLocation.lng, userLocation.lat])
          .addTo(map)
      }

      // Target markers — clean volt dots
      targets.forEach((t) => {
        const el = document.createElement('div')
        el.style.cursor = 'pointer'
        el.innerHTML = `
          <div style="
            width:12px;height:12px;background:#d4ff00;border-radius:50%;
            border:2px solid #000;box-shadow:0 0 8px rgba(212,255,0,0.4);
            transition:all 0.2s;
          "></div>`

        el.addEventListener('mouseenter', () => {
          el.querySelector('div')!.style.transform = 'scale(1.6)'
        })
        el.addEventListener('mouseleave', () => {
          el.querySelector('div')!.style.transform = 'scale(1)'
        })
        el.addEventListener('click', () => {
          onMarkerClick?.(t)
        })

        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([t.lng, t.lat])
          .addTo(map)

        markersRef.current.set(t.id, marker)
      })

      // Fit map to show all points
      if (targets.length > 0) {
        const allCoords: [number, number][] = targets.map(t => [t.lng, t.lat])
        if (userLocation) allCoords.push([userLocation.lng, userLocation.lat])

        const bounds = allCoords.reduce(
          (b, coord) => b.extend(coord),
          new mapboxgl.LngLatBounds(allCoords[0], allCoords[0])
        )
        map.fitBounds(bounds, { padding: 50, maxZoom: 14, duration: 800 })
      }
    })
  }, [targets, userLocation, onMarkerClick])

  useEffect(() => {
    initMap()
    return () => {
      mapRef.current?.remove()
      mapRef.current = null
      markersRef.current.clear()
    }
  }, [initMap])

  // Fly to selected target
  useEffect(() => {
    if (!mapRef.current || !selectedTargetId) return
    const target = targets.find(t => t.id === selectedTargetId)
    if (target) {
      mapRef.current.flyTo({ center: [target.lng, target.lat], zoom: 14, duration: 600 })
    }
  }, [selectedTargetId, targets])

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full" />
      <style jsx global>{`
        @keyframes locPulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
