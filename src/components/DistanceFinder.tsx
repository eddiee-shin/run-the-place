'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Coffee, TreePine, Landmark, ArrowRight, RotateCcw } from 'lucide-react'

// Mock data matching the schema — will be replaced by Supabase fetch
const TARGETS = [
  { id: '1', name: 'Hardware Société', slug: 'hardware-societe', description: 'European-inspired brunch in a laneway gem.', category: 'cafe', address: '120 Hardware St, Melbourne', lat: -37.8118, lng: 144.9617, goal_distance_km: 1.5, reward_name: 'Free Pastry' },
  { id: '2', name: 'Proud Mary', slug: 'proud-mary', description: 'World-class single origin coffee roasters.', category: 'cafe', address: '172 Oxford St, Collingwood', lat: -37.8003, lng: 144.9883, goal_distance_km: 2.5, reward_name: 'Free Filter Coffee' },
  { id: '3', name: 'Higher Ground', slug: 'higher-ground', description: 'Stunning converted power station cafe.', category: 'cafe', address: '650 Little Bourke St, Melbourne', lat: -37.8127, lng: 144.9545, goal_distance_km: 3.0, reward_name: 'Free Juice' },
  { id: '4', name: 'Royal Botanic Gardens', slug: 'royal-botanic', description: "Melbourne's beautiful botanical gardens.", category: 'park', address: 'Birdwood Ave, Melbourne', lat: -37.8304, lng: 144.9796, goal_distance_km: 3.0, reward_name: 'Explorer Badge' },
  { id: '5', name: 'Lune Croissanterie', slug: 'lune-croissanterie', description: "Melbourne's most famous croissants.", category: 'cafe', address: '119 Rose St, Fitzroy', lat: -37.7981, lng: 144.9782, goal_distance_km: 4.0, reward_name: 'Free Croissant' },
  { id: '6', name: 'Good Measure', slug: 'good-measure', description: 'The best filter coffee in Melbourne CBD.', category: 'cafe', address: '193 Lygon St, Carlton', lat: -37.8014, lng: 144.9669, goal_distance_km: 5.0, reward_name: 'Free Batch Brew Upgrade' },
  { id: '7', name: 'Auction Rooms', slug: 'auction-rooms', description: 'Industrial-chic North Melbourne institution.', category: 'cafe', address: '103-107 Errol St, North Melbourne', lat: -37.7985, lng: 144.9438, goal_distance_km: 6.0, reward_name: 'Free Cold Brew' },
  { id: '8', name: 'St Ali', slug: 'st-ali', description: 'Legendary South Melbourne coffee pioneer.', category: 'cafe', address: '12-18 Yarra Pl, South Melbourne', lat: -37.8330, lng: 144.9570, goal_distance_km: 7.0, reward_name: 'Free Espresso Tonic' },
  { id: '9', name: 'Hobba', slug: 'hobba', description: 'Bayside brunch destination with great vibes.', category: 'cafe', address: '1/33 Inkerman St, St Kilda', lat: -37.8610, lng: 144.9830, goal_distance_km: 8.0, reward_name: 'Free Acai Bowl' },
  { id: '10', name: 'Cibi', slug: 'cibi', description: 'Minimalist Japanese-Australian cafe & design store.', category: 'cafe', address: '45-47 Keele St, Collingwood', lat: -37.7940, lng: 144.9940, goal_distance_km: 10.0, reward_name: 'Free Matcha Latte' },
  { id: '11', name: 'Brighton Beach Boxes', slug: 'brighton-beach', description: 'Iconic colourful bathing boxes by the sea.', category: 'landmark', address: 'Esplanade, Brighton', lat: -37.9180, lng: 144.9870, goal_distance_km: 12.0, reward_name: 'Achievement Badge' },
]

type TripMode = 'roundtrip' | 'oneway'

const categoryIcons: Record<string, React.ReactNode> = {
  cafe: <Coffee size={16} />,
  park: <TreePine size={16} />,
  landmark: <Landmark size={16} />,
}

interface DistanceFinderProps {
  onSelectTarget?: (target: typeof TARGETS[0]) => void
}

export default function DistanceFinder({ onSelectTarget }: DistanceFinderProps) {
  const [distance, setDistance] = useState(5)
  const [mode, setMode] = useState<TripMode>('roundtrip')
  const [hasSearched, setHasSearched] = useState(false)

  // Calculate the effective one-way radius
  const effectiveRadius = mode === 'roundtrip' ? distance / 2 : distance
  const tolerance = Math.max(1.5, effectiveRadius * 0.3) // ±30% or at least 1.5km

  const recommendations = useMemo(() => {
    return TARGETS.filter(t => {
      const diff = Math.abs(t.goal_distance_km - effectiveRadius)
      return diff <= tolerance
    }).sort((a, b) => {
      // Sort by closeness to effective radius
      return Math.abs(a.goal_distance_km - effectiveRadius) - Math.abs(b.goal_distance_km - effectiveRadius)
    })
  }, [effectiveRadius, tolerance])

  return (
    <div className="space-y-6">
      {/* Distance Input */}
      <div className="glass-panel p-6 space-y-5">
        <div className="text-center">
          <p className="text-[10px] text-text-dim uppercase tracking-[0.2em] mb-2">
            How far do you want to run today?
          </p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-6xl font-black italic text-foreground tabular-nums">
              {distance}
            </span>
            <span className="text-xl font-bold text-text-dim">km</span>
          </div>
        </div>

        {/* Slider */}
        <div className="relative px-1">
          <input
            type="range"
            min={2}
            max={20}
            step={0.5}
            value={distance}
            onChange={(e) => {
              setDistance(parseFloat(e.target.value))
              setHasSearched(false)
            }}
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
          <div className="flex justify-between text-[10px] text-text-dim mt-1">
            <span>2km</span>
            <span>20km</span>
          </div>
        </div>

        {/* Trip Mode Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => { setMode('roundtrip'); setHasSearched(false) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all border ${
              mode === 'roundtrip'
                ? 'bg-volt text-black border-volt'
                : 'bg-transparent text-text-dim border-white/10 hover:border-white/30'
            }`}
          >
            <RotateCcw size={14} /> Round Trip
          </button>
          <button
            onClick={() => { setMode('oneway'); setHasSearched(false) }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all border ${
              mode === 'oneway'
                ? 'bg-volt text-black border-volt'
                : 'bg-transparent text-text-dim border-white/10 hover:border-white/30'
            }`}
          >
            <ArrowRight size={14} /> One Way
          </button>
        </div>

        {/* Search Button */}
        <button
          onClick={() => setHasSearched(true)}
          className="btn-primary w-full text-center flex items-center justify-center gap-2"
        >
          <MapPin size={18} />
          Find My Destination
        </button>

        {/* Effective Distance Hint */}
        {hasSearched && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-[10px] text-text-dim uppercase tracking-widest"
          >
            Showing places ~{effectiveRadius.toFixed(1)}km away
            {mode === 'roundtrip' && ` (${distance}km total round trip)`}
          </motion.p>
        )}
      </div>

      {/* Results */}
      <AnimatePresence>
        {hasSearched && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-3"
          >
            {recommendations.length > 0 ? (
              recommendations.map((target, index) => (
                <motion.button
                  key={target.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.08 }}
                  onClick={() => onSelectTarget?.(target)}
                  className="w-full glass-panel p-5 flex items-start gap-4 text-left hover:border-volt/30 transition-all group"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-volt/10 text-volt group-hover:bg-volt group-hover:text-black transition-all">
                    {categoryIcons[target.category] || <Coffee size={16} />}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg leading-tight group-hover:text-volt transition-colors">{target.name}</h3>
                    <p className="text-text-dim text-xs mt-1 line-clamp-1">{target.description}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] text-volt font-bold uppercase tracking-wider bg-volt/10 px-2 py-0.5 rounded-full">
                        {target.goal_distance_km}km away
                      </span>
                      <span className="text-[10px] text-accent-orange font-bold">
                        🎁 {target.reward_name}
                      </span>
                    </div>
                  </div>

                  <ArrowRight size={16} className="text-text-dim group-hover:text-volt transition-colors mt-1 flex-shrink-0" />
                </motion.button>
              ))
            ) : (
              <div className="glass-panel p-8 text-center">
                <p className="text-text-dim text-sm">No destinations found for this distance.</p>
                <p className="text-text-dim text-xs mt-1">Try adjusting your distance or trip mode.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
