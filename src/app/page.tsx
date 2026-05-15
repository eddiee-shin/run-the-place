'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, MapPin, Coffee, Trophy, Loader2, ArrowLeft, Gift, TreePine, Landmark } from 'lucide-react'
import Link from 'next/link'
import confetti from 'canvas-confetti'
import { Stamp } from '@/components/ui/Stamp'
import DiscoverMap, { type Target, type SpotKing } from '@/components/DiscoverMap'
import RouteMap from '@/components/RouteMap'
import SpotLeaderboard, { getLeaderboard } from '@/components/SpotLeaderboard'
import { User, Crown } from 'lucide-react'

// Mock data — will be replaced by Supabase fetch
const TARGETS: Target[] = [
  // CBD & Inner City
  { id: '1', name: 'Patricia Coffee Brewers', slug: 'patricia-coffee', description: 'Standing-room-only espresso bar. Legendary.', category: 'cafe', address: 'Little Bourke St, Melbourne', lat: -37.8127, lng: 144.9634, goal_distance_km: 0.8, reward_name: 'Free Long Black' },
  { id: '2', name: 'Brother Baba Budan', slug: 'brother-baba-budan', description: 'Iconic specialty cafe with hanging chairs.', category: 'cafe', address: '359 Little Bourke St, Melbourne', lat: -37.8131, lng: 144.9595, goal_distance_km: 1.0, reward_name: 'Free Single Origin' },
  { id: '3', name: 'Hardware Société', slug: 'hardware-societe', description: 'European-inspired brunch in a laneway gem.', category: 'cafe', address: '120 Hardware St, Melbourne', lat: -37.8118, lng: 144.9617, goal_distance_km: 1.5, reward_name: 'Free Pastry' },
  { id: '4', name: 'Higher Ground', slug: 'higher-ground', description: 'Stunning converted power station cafe.', category: 'cafe', address: '650 Little Bourke St, Melbourne', lat: -37.8127, lng: 144.9545, goal_distance_km: 1.8, reward_name: 'Free Juice' },
  { id: '5', name: 'Market Lane Coffee', slug: 'market-lane-qvm', description: 'Filter coffee perfection at Queen Vic Market.', category: 'cafe', address: 'Queen Victoria Market, Melbourne', lat: -37.8076, lng: 144.9568, goal_distance_km: 1.5, reward_name: 'Free Batch Brew' },
  // Carlton / Parkville
  { id: '6', name: 'Good Measure', slug: 'good-measure', description: 'The best filter coffee near Lygon St.', category: 'cafe', address: '193 Lygon St, Carlton', lat: -37.8014, lng: 144.9669, goal_distance_km: 2.0, reward_name: 'Free Batch Brew Upgrade' },
  { id: '7', name: 'Seven Seeds', slug: 'seven-seeds', description: 'Warehouse roastery serving exceptional brews.', category: 'cafe', address: '114 Berkeley St, Carlton', lat: -37.7979, lng: 144.9612, goal_distance_km: 2.5, reward_name: 'Free Pour Over' },
  { id: '8', name: 'Princes Park', slug: 'princes-park', description: 'Popular 3.2km running loop with flat terrain.', category: 'park', address: 'Princes Park, Carlton North', lat: -37.7850, lng: 144.9615, goal_distance_km: 3.5, reward_name: 'Runner Badge' },
  // Fitzroy / Collingwood
  { id: '9', name: 'Industry Beans', slug: 'industry-beans', description: 'Coffee meets innovation in a spacious warehouse.', category: 'cafe', address: '3/62 Rose St, Fitzroy', lat: -37.7984, lng: 144.9780, goal_distance_km: 3.0, reward_name: 'Free Specialty Latte' },
  { id: '10', name: 'Lune Croissanterie', slug: 'lune-croissanterie', description: "Melbourne's most famous croissants.", category: 'cafe', address: '119 Rose St, Fitzroy', lat: -37.7981, lng: 144.9782, goal_distance_km: 3.0, reward_name: 'Free Croissant' },
  { id: '11', name: 'Proud Mary', slug: 'proud-mary', description: 'World-class single origin coffee roasters.', category: 'cafe', address: '172 Oxford St, Collingwood', lat: -37.8003, lng: 144.9883, goal_distance_km: 3.5, reward_name: 'Free Filter Coffee' },
  { id: '12', name: 'Cibi', slug: 'cibi', description: 'Minimalist Japanese-Australian cafe & design store.', category: 'cafe', address: '45-47 Keele St, Collingwood', lat: -37.7940, lng: 144.9940, goal_distance_km: 4.0, reward_name: 'Free Matcha Latte' },
  { id: '13', name: 'Edinburgh Gardens', slug: 'edinburgh-gardens', description: 'Spacious park with running paths and BBQ areas.', category: 'park', address: 'Edinburgh Gardens, Fitzroy North', lat: -37.7860, lng: 144.9830, goal_distance_km: 4.0, reward_name: 'Explorer Badge' },
  { id: '14', name: 'Wide Open Road', slug: 'wide-open-road', description: 'A specialty coffee institution.', category: 'cafe', address: '274 Barkly St, Brunswick', lat: -37.7710, lng: 144.9600, goal_distance_km: 5.5, reward_name: 'Free Cold Drip' },
  // Brunswick / Northcote
  { id: '15', name: 'Plug Nickel', slug: 'plug-nickel', description: 'Third-wave espresso bar in Brunswick East.', category: 'cafe', address: '173 Lygon St, Brunswick East', lat: -37.7715, lng: 144.9675, goal_distance_km: 5.5, reward_name: 'Free Flat White' },
  { id: '16', name: 'Small Victories', slug: 'small-victories', description: 'Neighbourhood gem with excellent single origins.', category: 'cafe', address: '183 High St, Northcote', lat: -37.7695, lng: 144.9990, goal_distance_km: 6.5, reward_name: 'Free Batch Brew' },
  { id: '17', name: 'CERES Park', slug: 'ceres-park', description: 'Urban farm and bushland along Merri Creek trail.', category: 'park', address: 'CERES, Brunswick East', lat: -37.7645, lng: 144.9785, goal_distance_km: 6.5, reward_name: 'Trailblazer Badge' },
  // Richmond / Hawthorn
  { id: '18', name: 'Top Paddock', slug: 'top-paddock', description: 'All-day dining with stunning interiors.', category: 'cafe', address: '658 Church St, Richmond', lat: -37.8285, lng: 144.9945, goal_distance_km: 4.0, reward_name: 'Free Banana Bread' },
  { id: '19', name: 'Axil Coffee Roasters', slug: 'axil-coffee', description: 'Award-winning roasters in Hawthorn.', category: 'cafe', address: '322 Burwood Rd, Hawthorn', lat: -37.8220, lng: 145.0335, goal_distance_km: 6.0, reward_name: 'Free Espresso' },
  { id: '20', name: 'Studley Park Boathouse', slug: 'studley-park', description: 'Scenic riverside cafe along the Yarra Trail.', category: 'cafe', address: 'Boathouse Rd, Kew', lat: -37.7985, lng: 145.0120, goal_distance_km: 5.0, reward_name: 'Free Scone' },
  { id: '21', name: 'Yarra Trail - Dights Falls', slug: 'dights-falls', description: 'Beautiful waterfall loop along the Yarra.', category: 'park', address: 'Dights Falls, Abbotsford', lat: -37.7940, lng: 145.0010, goal_distance_km: 4.5, reward_name: 'Yarra Runner Badge' },
  // South Melbourne / Albert Park
  { id: '22', name: 'St Ali', slug: 'st-ali', description: 'Legendary South Melbourne coffee pioneer.', category: 'cafe', address: '12-18 Yarra Pl, South Melbourne', lat: -37.8330, lng: 144.9570, goal_distance_km: 2.5, reward_name: 'Free Espresso Tonic' },
  { id: '23', name: 'Clement Coffee', slug: 'clement-coffee', description: "South Melbourne Market's best kept secret.", category: 'cafe', address: 'South Melbourne Market', lat: -37.8318, lng: 144.9530, goal_distance_km: 2.5, reward_name: 'Free Iced Latte' },
  { id: '24', name: 'Albert Park Lake', slug: 'albert-park-lake', description: 'Classic 5km running loop around the F1 circuit.', category: 'park', address: 'Albert Park Lake, Albert Park', lat: -37.8460, lng: 144.9680, goal_distance_km: 4.0, reward_name: 'Lakeside Runner Badge' },
  // North Melbourne
  { id: '25', name: 'Auction Rooms', slug: 'auction-rooms', description: 'Industrial-chic North Melbourne institution.', category: 'cafe', address: '103-107 Errol St, North Melbourne', lat: -37.7985, lng: 144.9438, goal_distance_km: 3.0, reward_name: 'Free Cold Brew' },
  // St Kilda / Bayside
  { id: '26', name: 'Hobba', slug: 'hobba', description: 'Bayside brunch destination with great vibes.', category: 'cafe', address: '1/33 Inkerman St, St Kilda', lat: -37.8610, lng: 144.9830, goal_distance_km: 6.0, reward_name: 'Free Acai Bowl' },
  { id: '27', name: 'Monarch Cakes', slug: 'monarch-cakes', description: 'Legendary cake shop since 1934.', category: 'cafe', address: '103 Acland St, St Kilda', lat: -37.8670, lng: 144.9760, goal_distance_km: 6.5, reward_name: 'Free Kugelhopf Slice' },
  { id: '28', name: 'St Kilda Pier', slug: 'st-kilda-pier', description: 'Iconic pier with penguin colony at sunset.', category: 'landmark', address: 'St Kilda Pier, St Kilda', lat: -37.8640, lng: 144.9660, goal_distance_km: 6.5, reward_name: 'Sunset Runner Badge' },
  { id: '29', name: 'Brighton Beach Boxes', slug: 'brighton-beach', description: 'Iconic colourful bathing boxes by the sea.', category: 'landmark', address: 'Esplanade, Brighton', lat: -37.9180, lng: 144.9870, goal_distance_km: 12.0, reward_name: 'Beach Runner Badge' },
  // West / Footscray
  { id: '30', name: 'Rudimentary', slug: 'rudimentary', description: "Specialty coffee in Footscray's creative hub.", category: 'cafe', address: '189 Nicholson St, Footscray', lat: -37.7985, lng: 144.8975, goal_distance_km: 6.5, reward_name: 'Free Magic' },
  { id: '31', name: 'Williamstown Beach', slug: 'williamstown-beach', description: 'Beautiful beach with city skyline views.', category: 'landmark', address: 'The Esplanade, Williamstown', lat: -37.8630, lng: 144.9010, goal_distance_km: 10.0, reward_name: 'Bayside Explorer Badge' },
  // Scenic Trails
  { id: '32', name: 'Royal Botanic Gardens', slug: 'royal-botanic', description: "Melbourne's beautiful botanical gardens.", category: 'park', address: 'Birdwood Ave, Melbourne', lat: -37.8304, lng: 144.9796, goal_distance_km: 2.0, reward_name: 'Garden Runner Badge' },
  { id: '33', name: 'The Tan Track', slug: 'the-tan', description: "Melbourne's most famous 3.8km running loop.", category: 'park', address: 'The Tan, Royal Botanic Gardens', lat: -37.8330, lng: 144.9810, goal_distance_km: 2.5, reward_name: 'Tan Legend Badge' },
  { id: '34', name: 'Merri Creek Trail', slug: 'merri-creek-trail', description: 'Scenic creek-side trail from Clifton Hill to Coburg.', category: 'park', address: 'Merri Creek Trail, Clifton Hill', lat: -37.7880, lng: 144.9950, goal_distance_km: 4.5, reward_name: 'Creek Runner Badge' },
  { id: '35', name: 'Capital City Trail', slug: 'capital-city-trail', description: "29km loop connecting Melbourne's inner parks.", category: 'park', address: 'Capital City Trail, Melbourne', lat: -37.8200, lng: 144.9500, goal_distance_km: 3.0, reward_name: 'Capital Runner Badge' },
  // Outer East / Dandenong (~30km)
  { id: '36', name: 'Dandenong Market', slug: 'dandenong-market', description: 'Bustling historic market with diverse street food.', category: 'landmark', address: 'Clow St & Cleeland St, Dandenong', lat: -37.9810, lng: 145.2150, goal_distance_km: 30.0, reward_name: 'Market Explorer Badge' },
  { id: '37', name: 'The Public\'s Corner', slug: 'publics-corner', description: 'Modern cafe in the heart of Dandenong.', category: 'cafe', address: '1/225 Lonsdale St, Dandenong', lat: -37.9830, lng: 145.2130, goal_distance_km: 31.0, reward_name: 'Free Banana Bread' },
  // Outer South / Mentone (~25km)
  { id: '38', name: 'Mentone Beach', slug: 'mentone-beach', description: 'Picturesque bay views and coastal trails.', category: 'landmark', address: 'Beach Rd, Mentone', lat: -37.9850, lng: 145.0600, goal_distance_km: 25.0, reward_name: 'Coastal Runner Badge' },
  { id: '39', name: 'Busy Boy', slug: 'busy-boy', description: 'Specialty coffee and hearty brunch by the bay.', category: 'cafe', address: '86 Balcombe Rd, Mentone', lat: -37.9835, lng: 145.0650, goal_distance_km: 25.5, reward_name: 'Free Flat White' },
  // Outer North / Craigieburn (~25km)
  { id: '40', name: 'Craigieburn ANZAC Park', slug: 'anzac-park', description: 'Expansive parkland with great running paths.', category: 'park', address: 'Windrock Ave, Craigieburn', lat: -37.5900, lng: 144.9300, goal_distance_km: 26.0, reward_name: 'Northern Runner Badge' },
  { id: '41', name: 'Waterside Cafe', slug: 'waterside-cafe', description: 'Relaxed lakeside cafe in Highlands.', category: 'cafe', address: '1 Northshore Dr, Craigieburn', lat: -37.5920, lng: 144.9280, goal_distance_km: 26.5, reward_name: 'Free Iced Latte' },
  // Outer West / Werribee (~30km)
  { id: '42', name: 'Werribee Park', slug: 'werribee-park', description: 'Historic mansion and formal gardens.', category: 'park', address: 'K Road, Werribee South', lat: -37.9300, lng: 144.6700, goal_distance_km: 32.0, reward_name: 'Heritage Runner Badge' },
  { id: '43', name: 'Notorious Espresso', slug: 'notorious-espresso', description: 'Premium coffee and brunch in Werribee.', category: 'cafe', address: '81 Watton St, Werribee', lat: -37.9000, lng: 144.6600, goal_distance_km: 30.5, reward_name: 'Free Magic' },
]

const FLINDERS = { lat: -37.8183, lng: 144.9671 }

// Mock kings data — shows which runner "runs" each place
const SPOT_KINGS: SpotKing[] = [
  { targetId: '1', avatar: '🐆', name: 'Alex K.' },
  { targetId: '6', avatar: '🦊', name: 'Sarah M.' },
  { targetId: '9', avatar: '🐨', name: 'James W.' },
  { targetId: '11', avatar: '🏃‍♀️', name: 'Mina L.' },
  { targetId: '22', avatar: '🐬', name: 'Tom B.' },
  { targetId: '24', avatar: '🔥', name: 'Yuki T.' },
  { targetId: '29', avatar: '🦁', name: 'Chris R.' },
  { targetId: '33', avatar: '⚡', name: 'Dan P.' },
]

const categoryIcons: Record<string, React.ReactNode> = {
  cafe: <Coffee size={14} />,
  park: <TreePine size={14} />,
  landmark: <Landmark size={14} />,
}

// Haversine formula to calculate distance between two points
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function Home() {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedTarget, setSelectedTarget] = useState<Target | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isVerified, setIsVerified] = useState(false)
  const [extractedData, setExtractedData] = useState<any>(null)
  const [step, setStep] = useState<'discover' | 'route' | 'verified'>('discover')

  // Get user location
  useEffect(() => {
    if (!navigator.geolocation) { setUserLocation(FLINDERS); return }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation(FLINDERS),
      { enableHighAccuracy: true, timeout: 5000 }
    )
  }, [])

  // Sorted targets by distance from user
  const sortedTargets = useMemo(() => {
    if (!userLocation) return TARGETS
    return [...TARGETS]
      .map(t => ({ ...t, distFromUser: haversineKm(userLocation.lat, userLocation.lng, t.lat, t.lng) }))
      .sort((a, b) => a.distFromUser - b.distFromUser)
  }, [userLocation])

  const handleSelectTarget = (target: Target) => {
    setSelectedTarget(target)
    setStep('route')
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsAnalyzing(true)
    setIsVerified(false)
    try {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = async () => {
        const base64 = reader.result as string
        const res = await fetch('/api/analyze', { method: 'POST', body: JSON.stringify({ imageBase64: base64 }) })
        const json = await res.json()
        if (json.success) {
          setExtractedData(json.data)
          if (json.data.verified) triggerSuccess()
        }
        setIsAnalyzing(false)
      }
    } catch { setIsAnalyzing(false) }
  }

  const triggerSuccess = () => {
    setIsVerified(true)
    setStep('verified')
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 }, colors: ['#d4ff00', '#ffffff', '#ff6b00'] })
  }

  const resetFlow = () => {
    setSelectedTarget(null)
    setIsVerified(false)
    setExtractedData(null)
    setStep('discover')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="px-6 pt-8 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter">
            runtheplace<span className="text-volt">.</span>
          </h1>
          <p className="text-text-dim text-[10px] uppercase tracking-[0.15em] mt-0.5">Tag place and get the stamp</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/collection" className="flex items-center gap-1.5 text-[10px] font-bold text-volt uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-full border border-white/10 hover:bg-white/10 transition-all">
            <Trophy size={10} /> Collection
          </Link>
          <Link href="/profile" className="w-8 h-8 rounded-full bg-espresso-light border border-white/10 flex items-center justify-center hover:border-volt/30 transition-all" title="Profile">
            <User size={14} className="text-text-dim" />
          </Link>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {step === 'discover' && (
          <motion.div key="discover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col">
            {/* Map Area */}
            <div className="h-[45vh] relative border-y border-white/10">
              <DiscoverMap
                targets={TARGETS}
                userLocation={userLocation}
                selectedTargetId={hoveredId}
                onMarkerClick={handleSelectTarget}
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-volt border border-white/10 uppercase tracking-widest">
                {TARGETS.length} destinations
              </div>
            </div>

            {/* Destination List */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
              <p className="text-[10px] text-text-dim uppercase tracking-[0.2em] px-2 mb-2">
                <MapPin size={10} className="inline mr-1" />
                Nearby places — tap to start your run
              </p>
              {sortedTargets.map((target, index) => {
                const dist = 'distFromUser' in target ? (target as any).distFromUser : target.goal_distance_km
                return (
                  <motion.button
                    key={target.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    onClick={() => handleSelectTarget(target)}
                    onMouseEnter={() => setHoveredId(target.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="w-full glass-panel px-4 py-3 flex items-center gap-3 text-left hover:border-volt/30 transition-all group"
                  >
                    <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center rounded-lg bg-volt/10 text-volt group-hover:bg-volt group-hover:text-black transition-all">
                      {categoryIcons[target.category] || <Coffee size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm leading-tight group-hover:text-volt transition-colors truncate">{target.name}</h3>
                      <p className="text-text-dim text-[11px] truncate">{target.description}</p>
                    </div>
                    {/* King avatar */}
                    {(() => {
                      const king = SPOT_KINGS.find(k => k.targetId === target.id)
                      return king ? (
                        <div className="flex-shrink-0 flex flex-col items-center w-8" title={`${king.name} runs this place`}>
                          <Crown size={8} className="text-yellow-400 mb-0.5" />
                          <span className="text-lg leading-none">{king.avatar}</span>
                        </div>
                      ) : null
                    })()}
                    <div className="flex-shrink-0 text-right">
                      <p className="text-volt font-black text-sm">{dist.toFixed(1)}km</p>
                      <p className="text-[9px] text-accent-orange font-bold truncate max-w-[80px]">🎁 {target.reward_name}</p>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          </motion.div>
        )}

        {step === 'route' && selectedTarget && (
          <motion.div key="route" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="flex-1 flex flex-col px-4 py-4 space-y-4 overflow-y-auto">
            {/* Back */}
            <button onClick={resetFlow} className="flex items-center gap-2 text-text-dim hover:text-white transition-colors text-sm">
              <ArrowLeft size={16} /> Back to map
            </button>

            {/* Route Map */}
            <RouteMap destination={{ lat: selectedTarget.lat, lng: selectedTarget.lng, name: selectedTarget.name }} />

            {/* Target Info */}
            <div className="glass-panel p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                {categoryIcons[selectedTarget.category] ? <Coffee size={60} /> : <Coffee size={60} />}
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-volt mb-3">
                  <Trophy size={16} />
                  <span className="text-[10px] font-bold tracking-wider uppercase">Your Target</span>
                </div>
                <h2 className="text-2xl font-bold mb-1">{selectedTarget.name}</h2>
                <p className="text-text-dim text-xs mb-4">{selectedTarget.description}</p>
                <div className="flex items-center gap-1 text-text-dim text-xs mb-4">
                  <MapPin size={12} />
                  <span>{selectedTarget.address}</span>
                </div>
                <div className="bg-white/5 rounded-xl p-3 flex justify-between items-center border border-white/5">
                  <div>
                    <p className="text-[9px] uppercase tracking-widest text-text-dim mb-0.5">Distance</p>
                    <p className="text-lg font-bold">{selectedTarget.goal_distance_km}km</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] uppercase tracking-widest text-text-dim mb-0.5">Reward</p>
                    <p className="text-base font-bold text-volt italic flex items-center gap-1 justify-end">
                      <Gift size={12} /> {selectedTarget.reward_name}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <SpotLeaderboard 
              targetName={selectedTarget.name} 
              entries={getLeaderboard(selectedTarget.slug)} 
            />

            {/* Upload */}
            <label className="block cursor-pointer">
              <div className={`glass-panel border-dashed border-2 p-10 flex flex-col items-center justify-center transition-all ${isAnalyzing ? 'opacity-50 pointer-events-none' : 'hover:border-volt/50 hover:bg-white/5'} border-white/20`}>
                {isAnalyzing ? (
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="animate-spin text-volt" size={36} />
                    <p className="text-volt font-bold animate-pulse text-sm">ANALYZING RUN...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <div className="w-14 h-14 bg-espresso-light rounded-full flex items-center justify-center mb-3">
                      <Upload className="text-white" size={20} />
                    </div>
                    <p className="font-bold text-sm mb-1">Upload Screenshot</p>
                    <p className="text-text-dim text-xs">Verify your run to {selectedTarget.name}</p>
                  </div>
                )}
              </div>
              <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={isAnalyzing} />
            </label>

            {/* Demo */}
            {!isAnalyzing && (
              <button onClick={triggerSuccess} className="text-[10px] uppercase tracking-widest text-text-dim hover:text-volt transition-colors text-center">
                👉 Demo: Test stamp animation
              </button>
            )}
          </motion.div>
        )}

        {step === 'verified' && selectedTarget && (
          <motion.div key="verified" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col items-center justify-center px-6 py-8">
            <div className="glass-panel p-8 text-center w-full max-w-md">
              <Stamp isVisible={isVerified} text="VERIFIED" />
              <div className="mt-6">
                <p className="text-volt font-black text-2xl mb-2">MISSION COMPLETE!</p>
                <p className="text-foreground font-bold text-lg mb-1">{selectedTarget.name}</p>
                <p className="text-text-dim text-sm">{selectedTarget.reward_name}</p>
              </div>
              {extractedData && (
                <div className="flex justify-center gap-8 mt-6">
                  <div><p className="text-[10px] text-text-dim uppercase tracking-widest">Distance</p><p className="text-xl font-bold">{extractedData.distance_km}km</p></div>
                  <div><p className="text-[10px] text-text-dim uppercase tracking-widest">Date</p><p className="text-xl font-bold">{extractedData.activity_date}</p></div>
                </div>
              )}
              <p className="text-volt text-xs uppercase tracking-widest mt-6 font-bold animate-pulse">Show this screen to the staff</p>
            </div>
            <button onClick={resetFlow} className="mt-6 glass-panel px-6 py-3 text-text-dim hover:text-white transition-colors text-sm">
              ← Back to Home
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
