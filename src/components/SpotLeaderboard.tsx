'use client'

import { motion } from 'framer-motion'
import { Crown, Medal, Timer, Flame, TrendingUp } from 'lucide-react'

interface LeaderboardEntry {
  rank: number
  name: string
  pace: string       // e.g. "5:12/km"
  visits: number
  lastRun: string    // e.g. "2h ago"
  avatarEmoji?: string
}

interface SpotLeaderboardProps {
  targetName: string
  entries: LeaderboardEntry[]
}

// Mock data generator per target slug
const MOCK_LEADERBOARDS: Record<string, LeaderboardEntry[]> = {
  default: [
    { rank: 1, name: 'Alex K.', pace: '4:32/km', visits: 12, lastRun: '2h ago', avatarEmoji: '🏃‍♂️' },
    { rank: 2, name: 'Sarah M.', pace: '4:55/km', visits: 8, lastRun: '1d ago', avatarEmoji: '🏃‍♀️' },
    { rank: 3, name: 'James W.', pace: '5:10/km', visits: 7, lastRun: '3d ago', avatarEmoji: '🏃' },
    { rank: 4, name: 'Mina L.', pace: '5:22/km', visits: 5, lastRun: '5d ago', avatarEmoji: '🏃‍♀️' },
    { rank: 5, name: 'Tom B.', pace: '5:45/km', visits: 3, lastRun: '1w ago', avatarEmoji: '🏃‍♂️' },
  ],
}

export function getLeaderboard(slug: string): LeaderboardEntry[] {
  return MOCK_LEADERBOARDS[slug] || MOCK_LEADERBOARDS.default
}

const rankStyles: Record<number, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
  1: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', icon: <Crown size={14} /> },
  2: { bg: 'bg-gray-300/10', border: 'border-gray-400/30', text: 'text-gray-300', icon: <Medal size={14} /> },
  3: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-400', icon: <Medal size={14} /> },
}

export default function SpotLeaderboard({ targetName, entries }: SpotLeaderboardProps) {
  if (!entries || entries.length === 0) {
    return (
      <div className="glass-panel p-6 text-center">
        <p className="text-text-dim text-sm">No runners yet. Be the first to run this place!</p>
      </div>
    )
  }

  const king = entries[0]

  return (
    <div className="space-y-3">
      {/* Section Title */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-[10px] text-text-dim uppercase tracking-[0.2em] flex items-center gap-1.5">
          <TrendingUp size={10} /> Leaderboard
        </h3>
        <span className="text-[10px] text-text-dim">{entries.length} runners</span>
      </div>

      {/* #1 King Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-4 border-yellow-500/20 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-500/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-yellow-500/15 flex items-center justify-center text-2xl border border-yellow-500/30">
            {king.avatarEmoji || '🏃'}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Crown size={12} className="text-yellow-400" />
              <span className="text-[9px] text-yellow-400 font-black uppercase tracking-widest">
                Runs This Place
              </span>
            </div>
            <p className="font-bold text-lg leading-tight">{king.name}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-yellow-400 mb-0.5">
              <Timer size={10} />
              <span className="font-black text-sm">{king.pace}</span>
            </div>
            <div className="flex items-center gap-1 text-text-dim">
              <Flame size={10} />
              <span className="text-[10px] font-bold">{king.visits} runs</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Rest of Leaderboard */}
      {entries.slice(1).map((entry, index) => {
        const style = rankStyles[entry.rank] || { bg: 'bg-white/5', border: 'border-white/5', text: 'text-text-dim', icon: null }
        return (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: (index + 1) * 0.06 }}
            className={`glass-panel px-4 py-3 flex items-center gap-3 ${style.border}`}
          >
            {/* Rank */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${style.bg} ${style.text}`}>
              {style.icon || entry.rank}
            </div>

            {/* Avatar */}
            <span className="text-lg">{entry.avatarEmoji || '🏃'}</span>

            {/* Name */}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm truncate">{entry.name}</p>
              <p className="text-[10px] text-text-dim">{entry.lastRun}</p>
            </div>

            {/* Stats */}
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-sm">{entry.pace}</p>
              <p className="text-[10px] text-text-dim">{entry.visits} runs</p>
            </div>
          </motion.div>
        )
      })}

      {/* CTA */}
      <p className="text-center text-[10px] text-text-dim uppercase tracking-widest pt-1">
        Run here to claim your spot on the board
      </p>
    </div>
  )
}
