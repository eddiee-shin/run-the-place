'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, Check, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

// Cute avatar options
const AVATARS = [
  '🏃', '🏃‍♀️', '🏃‍♂️', '🐆', '🐕', '🦊', '🐱', '🐻',
  '🦁', '🐨', '🐼', '🐸', '🐵', '🦄', '🐲', '🦅',
  '🐧', '🐬', '🐙', '🦋', '🌸', '⚡', '🔥', '💎',
  '🌈', '🍀', '☕', '🎯', '🏆', '👟', '🎧', '🧢',
]

export default function ProfilePage() {
  const router = useRouter()
  const supabase = createClient()
  const [displayName, setDisplayName] = useState('')
  const [selectedAvatar, setSelectedAvatar] = useState('🏃')
  const [memo, setMemo] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (profile) {
        setDisplayName(profile.display_name || '')
        setSelectedAvatar(profile.avatar_url || '🏃')
        setMemo(profile.running_memo || '')
      }
    }
    loadProfile()
  }, [])

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        display_name: displayName,
        avatar_url: selectedAvatar,
        running_memo: memo,
        updated_at: new Date().toISOString(),
      })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-6 py-12">
      {/* Header */}
      <header className="w-full max-w-md mb-8 flex items-center justify-between">
        <Link href="/" className="text-text-dim hover:text-white transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-2xl font-black italic tracking-tighter">PROFILE</h1>
        <button onClick={handleLogout} className="text-text-dim hover:text-red-400 transition-colors">
          <LogOut size={20} />
        </button>
      </header>

      <main className="w-full max-w-md space-y-6">
        {/* Avatar Preview */}
        <div className="flex flex-col items-center">
          <motion.div
            key={selectedAvatar}
            initial={{ scale: 0.5, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            className="w-24 h-24 rounded-full bg-espresso-light border-2 border-volt/30 flex items-center justify-center text-5xl mb-3"
          >
            {selectedAvatar}
          </motion.div>
          <p className="text-text-dim text-[10px] uppercase tracking-widest">Your Runner Avatar</p>
        </div>

        {/* Avatar Picker */}
        <div className="glass-panel p-5">
          <p className="text-[10px] text-text-dim uppercase tracking-[0.2em] mb-3">Choose Your Character</p>
          <div className="grid grid-cols-8 gap-2">
            {AVATARS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setSelectedAvatar(emoji)}
                className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all
                  ${selectedAvatar === emoji
                    ? 'bg-volt/20 border-2 border-volt scale-110'
                    : 'bg-white/5 border border-white/10 hover:bg-white/10 hover:scale-105'
                  }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Display Name */}
        <div className="glass-panel p-5 space-y-3">
          <label className="text-[10px] text-text-dim uppercase tracking-[0.2em]">Runner Name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your display name"
            maxLength={20}
            className="w-full bg-espresso-light border border-white/10 rounded-xl px-4 py-3 text-foreground font-bold focus:outline-none focus:border-volt/50 transition-colors"
          />
        </div>

        {/* Running Memo */}
        <div className="glass-panel p-5 space-y-3">
          <label className="text-[10px] text-text-dim uppercase tracking-[0.2em]">Running Motto</label>
          <input
            type="text"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="e.g. I run this place! 🏆"
            maxLength={50}
            className="w-full bg-espresso-light border border-white/10 rounded-xl px-4 py-3 text-foreground focus:outline-none focus:border-volt/50 transition-colors"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving || !displayName.trim()}
          className={`btn-primary w-full text-center flex items-center justify-center gap-2 ${saved ? 'bg-green-500' : ''}`}
        >
          {saved ? (
            <><Check size={18} /> Saved!</>
          ) : saving ? (
            'Saving...'
          ) : (
            'Save Profile'
          )}
        </button>
      </main>

      <footer className="mt-auto pt-12 text-text-dim text-[10px] uppercase tracking-[0.2em]">
        &copy; 2026 runtheplace lab
      </footer>
    </div>
  )
}
