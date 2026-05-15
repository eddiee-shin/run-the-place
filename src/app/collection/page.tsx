'use client'

import { motion } from 'framer-motion'
import { Trophy, ArrowLeft, Calendar, MapPin } from 'lucide-react'
import Link from 'next/link'
import MapContainer from '@/components/MapContainer'
import { Stamp } from '@/components/ui/Stamp'

// Mock Data for Demo
const MOCK_STAMPS = [
  { id: '1', name: 'Good Measure', date: '2026-05-01', lat: -37.8014, lng: 144.9669 },
  { id: '2', name: 'Tone Coffee', date: '2026-04-25', lat: -37.8101, lng: 144.9812 },
  { id: '3', name: 'Market Lane', date: '2026-04-18', lat: -37.8210, lng: 144.9588 },
]

export default function CollectionPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-6 py-12">
      {/* Header */}
      <header className="w-full max-w-md mb-8 flex items-center justify-between">
        <Link href="/" className="text-text-dim hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-2xl font-black italic tracking-tighter">MY COLLECTION</h1>
        <div className="w-6" /> {/* Spacer */}
      </header>

      <main className="w-full max-w-md space-y-8">
        {/* Map View */}
        <section className="h-64 glass-panel relative">
          <MapContainer locations={MOCK_STAMPS} />
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-volt border border-white/10 uppercase tracking-widest">
            {MOCK_STAMPS.length} Places Explored
          </div>
        </section>

        {/* Stats Summary */}
        <section className="grid grid-cols-2 gap-4">
          <div className="glass-panel p-4 text-center">
            <p className="text-[10px] text-text-dim uppercase tracking-widest mb-1">Total Distance</p>
            <p className="text-2xl font-black italic">42.5<span className="text-xs ml-1">KM</span></p>
          </div>
          <div className="glass-panel p-4 text-center">
            <p className="text-[10px] text-text-dim uppercase tracking-widest mb-1">Rewards Claimed</p>
            <p className="text-2xl font-black italic text-volt">3</p>
          </div>
        </section>

        {/* Stamp List */}
        <section className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-text-dim flex items-center gap-2">
            <Trophy size={14} /> Collected Stamps
          </h2>
          
          <div className="space-y-3">
            {MOCK_STAMPS.map((stamp, index) => (
              <motion.div 
                key={stamp.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="glass-panel p-4 flex items-center gap-4 relative overflow-hidden"
              >
                {/* Mini Stamp Icon */}
                <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center border-2 border-volt/30 rounded-lg bg-volt/5">
                  <span className="text-volt font-black text-xs italic">STAMP</span>
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-lg leading-tight">{stamp.name}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1 text-[10px] text-text-dim">
                      <Calendar size={10} />
                      <span>{stamp.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-text-dim">
                      <MapPin size={10} />
                      <span>Melbourne</span>
                    </div>
                  </div>
                </div>

                {/* Subtle verified check */}
                <div className="bg-volt/10 p-2 rounded-full">
                  <Trophy size={16} className="text-volt" />
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="mt-12 text-text-dim text-[10px] uppercase tracking-[0.2em]">
        &copy; 2026 runtheplace lab
      </footer>
    </div>
  )
}
