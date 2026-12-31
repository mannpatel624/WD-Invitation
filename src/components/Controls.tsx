import { motion } from 'framer-motion'
import { Music2, Pause } from 'lucide-react'

/** One quiet companion: the music. */
export function Controls({ visible, playing, onToggle }: { visible: boolean; playing: boolean; onToggle: () => void }) {
  const label = playing ? 'Pause music' : 'Play music'
  if (!visible) return null
  return (
    <motion.button type="button" onClick={onToggle} aria-pressed={playing} aria-label={label} title={label}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-ivory text-burgundy shadow-[0_8px_28px_rgba(53,18,31,.28)] ring-1 ring-gold/50 transition-colors duration-400 hover:bg-burgundy hover:text-ivory lg:bottom-7 lg:right-7"
      initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}>
      {playing ? <Pause size={18} strokeWidth={1.5} /> : <Music2 size={18} strokeWidth={1.5} />}
    </motion.button>
  )
}
