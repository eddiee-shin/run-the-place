'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Check } from 'lucide-react'

interface StampProps {
  isVisible: boolean
  text?: string
}

export function Stamp({ isVisible, text = 'VERIFIED' }: StampProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ scale: 2, rotate: -20, opacity: 0 }}
          animate={{ 
            scale: 1, 
            rotate: -12, 
            opacity: 1,
            transition: { 
              type: 'spring', 
              damping: 12, 
              stiffness: 200 
            }
          }}
          exit={{ scale: 0.5, opacity: 0 }}
          className="relative pointer-events-none select-none"
        >
          {/* Stamp Outer Border */}
          <div className="border-8 border-volt rounded-xl px-8 py-4 bg-transparent backdrop-blur-sm relative overflow-hidden stamp-texture">
            <div className="flex flex-col items-center justify-center gap-1">
              <Check className="text-volt w-12 h-12 stroke-[4px]" />
              <span className="text-volt font-black text-4xl tracking-tighter italic">
                {text}
              </span>
            </div>
            
            {/* Ink Blotches (Optional Decorative Elements) */}
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-volt/20 rounded-full blur-md" />
            <div className="absolute -bottom-2 -left-2 w-10 h-10 bg-volt/10 rounded-full blur-lg" />
          </div>

          {/* Impact Dust Effect */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="absolute inset-0 border-4 border-volt/30 rounded-xl"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
