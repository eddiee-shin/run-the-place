'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { RotateCcw } from 'lucide-react'

interface RouteMapProps {
  destination: { lat: number; lng: number; name: string }
}

const FLINDERS_STATION = { lat: -37.8183, lng: 144.9671 }
const DEFAULT_PACE_MIN_PER_KM = 6.0

export default function RouteMap({ destination }: RouteMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const waypointMarkersRef = useRef<mapboxgl.Marker[]>([])
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [directDistance, setDirectDistance] = useState<number | null>(null)
  const [desiredDistance, setDesiredDistance] = useState<number | null>(null)
  const [routeInfo, setRouteInfo] = useState<{
    distance: string
    runTime: string
    pace: string
  } | null>(null)
  const [locationStatus, setLocationStatus] = useState<'loading' | 'granted' | 'denied'>('loading')

  useEffect(() => {
    if (!navigator.geolocation) { setUserLocation(FLINDERS_STATION); setLocationStatus('denied'); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocationStatus('granted') },
      () => { setUserLocation(FLINDERS_STATION); setLocationStatus('denied') },
      { enableHighAccuracy: true, timeout: 5000 }
    )
  }, [])

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || !userLocation) return
    if (mapRef.current) return // already initialized

    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || ''

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [(userLocation.lng + destination.lng) / 2, (userLocation.lat + destination.lat) / 2],
      zoom: 12,
      attributionControl: false,
    })
    mapRef.current = map

    map.on('load', () => {
      // Start marker
      const startEl = document.createElement('div')
      startEl.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;">
          <div style="font-size:24px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🏃</div>
          <div style="background:#4285F4;color:white;font-size:9px;font-weight:900;padding:2px 6px;border-radius:6px;margin-top:-2px;">START</div>
        </div>`
      new mapboxgl.Marker({ element: startEl, anchor: 'bottom' })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map)

      // End marker
      const endEl = document.createElement('div')
      endEl.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;">
          <div style="font-size:24px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5));">🏁</div>
          <div style="background:#d4ff00;color:#000;font-size:9px;font-weight:900;padding:2px 6px;border-radius:6px;margin-top:-2px;white-space:nowrap;max-width:120px;overflow:hidden;text-overflow:ellipsis;">${destination.name}</div>
        </div>`
      new mapboxgl.Marker({ element: endEl, anchor: 'bottom' })
        .setLngLat([destination.lng, destination.lat])
        .addTo(map)

      // Add route source and layers (empty initially)
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } },
      })
      map.addLayer({
        id: 'route-glow', type: 'line', source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#d4ff00', 'line-width': 10, 'line-opacity': 0.2, 'line-blur': 4 },
      })
      map.addLayer({
        id: 'route-line', type: 'line', source: 'route',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: { 'line-color': '#d4ff00', 'line-width': 4, 'line-opacity': 0.9 },
      })

      // Fetch initial direct route
      fetchRoute(map, userLocation, destination, [])
    })

    return () => { map.remove(); mapRef.current = null }
  }, [userLocation, destination])

  // Recalculate route when desired distance changes
  useEffect(() => {
    if (!mapRef.current || !userLocation || directDistance === null || desiredDistance === null) return
    if (desiredDistance <= directDistance * 1.1) {
      // Direct route (within 10% tolerance)
      fetchRoute(mapRef.current, userLocation, destination, [])
    } else {
      // Calculate detour waypoint
      const waypoints = calculateDetourWaypoint(userLocation, destination, desiredDistance)
      fetchRoute(mapRef.current, userLocation, destination, waypoints)
    }
  }, [desiredDistance])

  const calculateDetourWaypoint = (
    start: { lat: number; lng: number },
    end: { lat: number; lng: number },
    targetKm: number
  ): { lat: number; lng: number }[] => {
    // Midpoint of start-end
    const midLat = (start.lat + end.lat) / 2
    const midLng = (start.lng + end.lng) / 2

    // Direction perpendicular to start-end line
    const dLat = end.lat - start.lat
    const dLng = end.lng - start.lng

    // Normalize and rotate 90 degrees
    const len = Math.sqrt(dLat * dLat + dLng * dLng)
    const perpLat = -dLng / len
    const perpLng = dLat / len

    // How far to push the waypoint (rough estimate: 1 degree ≈ 111km)
    const extraKm = (targetKm - (directDistance || targetKm)) / 2
    const offsetDeg = (extraKm / 111) * 0.8

    // Create waypoint offset from midpoint
    const wp = {
      lat: midLat + perpLat * offsetDeg,
      lng: midLng + perpLng * offsetDeg,
    }

    return [wp]
  }

  const fetchRoute = async (
    map: mapboxgl.Map,
    start: { lat: number; lng: number },
    end: { lat: number; lng: number },
    waypoints: { lat: number; lng: number }[]
  ) => {
    try {
      // Build coordinates string: start;waypoint1;...;end
      const coords = [
        `${start.lng},${start.lat}`,
        ...waypoints.map(wp => `${wp.lng},${wp.lat}`),
        `${end.lng},${end.lat}`,
      ].join(';')

      const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${coords}?geometries=geojson&overview=full&steps=true&access_token=${mapboxgl.accessToken}`
      const res = await fetch(url)
      const data = await res.json()
      if (!data.routes || data.routes.length === 0) return

      const route = data.routes[0]
      const distanceKm = route.distance / 1000
      const runTimeMin = distanceKm * DEFAULT_PACE_MIN_PER_KM
      const runHours = Math.floor(runTimeMin / 60)
      const runMins = Math.round(runTimeMin % 60)
      const runTimeStr = runHours > 0 ? `${runHours}h ${runMins}m` : `${runMins}min`

      // Set direct distance on first load (no waypoints)
      if (waypoints.length === 0 && directDistance === null) {
        setDirectDistance(distanceKm)
        setDesiredDistance(distanceKm)
      }

      setRouteInfo({
        distance: `${distanceKm.toFixed(1)}km`,
        runTime: runTimeStr,
        pace: `${Math.floor(DEFAULT_PACE_MIN_PER_KM)}:${String(Math.round((DEFAULT_PACE_MIN_PER_KM % 1) * 60)).padStart(2, '0')}/km`,
      })

      // Update route on map
      const source = map.getSource('route') as mapboxgl.GeoJSONSource
      if (source) {
        source.setData({
          type: 'Feature',
          properties: {},
          geometry: route.geometry,
        })
      }

      // Clear old waypoint markers
      waypointMarkersRef.current.forEach(m => m.remove())
      waypointMarkersRef.current = []

      // Add waypoint markers
      waypoints.forEach((wp, i) => {
        const el = document.createElement('div')
        el.innerHTML = `
          <div style="
            width:20px;height:20px;border-radius:50%;
            background:#ff6b00;border:2px solid #000;
            display:flex;align-items:center;justify-content:center;
            font-size:10px;font-weight:900;color:white;
            box-shadow:0 0 8px rgba(255,107,0,0.4);
          ">↗</div>`
        const marker = new mapboxgl.Marker({ element: el })
          .setLngLat([wp.lng, wp.lat])
          .addTo(map)
        waypointMarkersRef.current.push(marker)
      })

      // Add KM markers
      addKmMarkers(map, route.geometry.coordinates, distanceKm)

      // Fit bounds
      const allCoords = route.geometry.coordinates
      const bounds = allCoords.reduce(
        (b: mapboxgl.LngLatBounds, c: [number, number]) => b.extend(c),
        new mapboxgl.LngLatBounds(allCoords[0], allCoords[0])
      )
      map.fitBounds(bounds, { padding: 60, duration: 600 })

    } catch (err) {
      console.error('Failed to fetch route:', err)
    }
  }

  const addKmMarkers = (map: mapboxgl.Map, coordinates: [number, number][], totalKm: number) => {
    // Remove existing km markers
    document.querySelectorAll('.km-marker').forEach(el => el.remove())

    let markerInterval = 1
    if (totalKm >= 5 && totalKm < 10) {
      markerInterval = 2
    } else if (totalKm >= 10 && totalKm < 20) {
      markerInterval = 3
    } else if (totalKm >= 20) {
      markerInterval = 5
    }

    let accumulated = 0
    let nextKm = markerInterval
    const R = 6371000

    for (let i = 1; i < coordinates.length && nextKm <= Math.floor(totalKm); i++) {
      const [lng1, lat1] = coordinates[i - 1]
      const [lng2, lat2] = coordinates[i]
      const dLat = (lat2 - lat1) * Math.PI / 180
      const dLng = (lng2 - lng1) * Math.PI / 180
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
      const segDist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

      if (accumulated + segDist >= nextKm * 1000) {
        const overshoot = (nextKm * 1000 - accumulated) / segDist
        const markerLng = lng1 + (lng2 - lng1) * overshoot
        const markerLat = lat1 + (lat2 - lat1) * overshoot

        const el = document.createElement('div')
        el.className = 'km-marker'
        el.innerHTML = `
          <div style="
            background:#000;color:#d4ff00;font-size:10px;font-weight:900;
            width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;
            border:2px solid #d4ff00;box-shadow:0 0 6px rgba(212,255,0,0.3);
          ">${nextKm}</div>`

        new mapboxgl.Marker({ element: el, anchor: 'center' })
          .setLngLat([markerLng, markerLat])
          .addTo(map)

        nextKm += markerInterval
      }
      accumulated += segDist
    }
  }

  const maxSliderDistance = directDistance ? Math.max(Math.ceil(directDistance * 3), 15) : 15

  return (
    <div className="relative w-full space-y-3">
      {/* Map */}
      <div className="w-full h-72 rounded-2xl overflow-hidden border border-white/10">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>

      {/* Distance Slider */}
      {directDistance !== null && desiredDistance !== null && (
        <div className="glass-panel p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-text-dim uppercase tracking-[0.15em]">
              🎯 How far do you want to run?
            </p>
            {desiredDistance > directDistance * 1.1 && (
              <button
                onClick={() => setDesiredDistance(directDistance)}
                className="text-[10px] text-text-dim hover:text-volt transition-colors flex items-center gap-1"
              >
                <RotateCcw size={10} /> Shortest
              </button>
            )}
          </div>

          {/* Distance Display */}
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-4xl font-black italic text-foreground tabular-nums">
              {desiredDistance.toFixed(1)}
            </span>
            <span className="text-lg font-bold text-text-dim">km</span>
          </div>

          {/* Slider */}
          <div className="px-1">
            <input
              type="range"
              min={Math.max(1, Math.floor(directDistance))}
              max={maxSliderDistance}
              step={0.5}
              value={desiredDistance}
              onChange={(e) => setDesiredDistance(parseFloat(e.target.value))}
              className="w-full h-2 bg-espresso-light rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-6
                [&::-webkit-slider-thumb]:h-6
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-volt
                [&::-webkit-slider-thumb]:shadow-[0_0_12px_rgba(212,255,0,0.5)]
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:border-2
                [&::-webkit-slider-thumb]:border-black"
            />
            <div className="flex justify-between text-[9px] text-text-dim mt-1 px-0.5">
              <span>🏃 Shortest ({directDistance.toFixed(1)}km)</span>
              <span>{maxSliderDistance}km 🔥</span>
            </div>
          </div>

          {/* Extra distance label */}
          {desiredDistance > directDistance * 1.1 && (
            <p className="text-center text-[10px] text-accent-orange font-bold">
              +{(desiredDistance - directDistance).toFixed(1)}km scenic detour added
            </p>
          )}
        </div>
      )}

      {/* Runner Stats */}
      {routeInfo && (
        <div className="flex gap-2">
          <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 flex-1 text-center">
            <p className="text-[9px] text-text-dim uppercase tracking-widest">🏃 Route</p>
            <p className="text-base font-black text-volt">{routeInfo.distance}</p>
          </div>
          <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 flex-1 text-center">
            <p className="text-[9px] text-text-dim uppercase tracking-widest">⏱️ Est. Run</p>
            <p className="text-base font-black text-foreground">{routeInfo.runTime}</p>
          </div>
          <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-xl px-3 py-2 flex-1 text-center">
            <p className="text-[9px] text-text-dim uppercase tracking-widest">🔥 Pace</p>
            <p className="text-base font-black text-accent-orange">{routeInfo.pace}</p>
          </div>
        </div>
      )}

      {/* Location Status */}
      {locationStatus === 'denied' && (
        <p className="text-[10px] text-text-dim text-center uppercase tracking-widest">
          📍 Using Flinders Station as start · Enable GPS for your location
        </p>
      )}
    </div>
  )
}
