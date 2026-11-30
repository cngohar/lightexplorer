'use client'

/**
 * PhotoToolbar — the ONLY chrome while photo mode is on: two floating
 * pill buttons, bottom-center like the mode bar and lifted above the
 * mobile safe area. "Capture photo" reuses the exact snapshot pipeline
 * of the HUD's quick Snapshot button (requestSnapshot → shutter sound →
 * toast); "Exit" hands the camera back to the director. Escape exits
 * too (handled in LightExplorerApp's keyboard layer).
 */

import { motion } from 'framer-motion'
import { Camera, X } from 'lucide-react'
import { requestSnapshot } from '@/lib/scene-capture'
import { leAudio } from '@/lib/explorer-audio'
import { useToast } from '@/hooks/use-toast'
import { exitPhotoMode } from './photo-mode'

export default function PhotoToolbar() {
  const { toast } = useToast()

  // Identical to the HUD Snapshot button's handler — one capture path.
  const capture = () => {
    const ok = requestSnapshot()
    if (ok) {
      leAudio.shutter()
      toast({ title: 'Snapshot saved', description: 'The picture was downloaded as a PNG.' })
    } else {
      toast({
        title: 'Snapshot unavailable',
        description: 'The 3D scene is still loading — try again in a moment.',
      })
    }
  }

  return (
    <motion.div
      role="toolbar"
      aria-label="Photo mode — drag the scene to orbit, scroll or pinch to zoom"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/90 p-1.5 shadow-lg backdrop-blur"
    >
      <button
        type="button"
        onClick={capture}
        aria-label="Capture photo — download a framed picture of the lab"
        title="Capture photo — download a framed picture of the lab"
        className="flex items-center gap-1.5 rounded-xl bg-[#3b3226] px-3 py-2 text-[11px] font-medium tracking-wide text-[#f6efe0] shadow-sm transition hover:bg-[#b08d57] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95"
      >
        <Camera className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">Capture photo</span>
      </button>
      <button
        type="button"
        onClick={exitPhotoMode}
        aria-label="Exit photo mode — restore the interface (Esc)"
        title="Exit photo mode — restore the interface (Esc)"
        className="flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-medium tracking-wide text-[#5a4a35] transition hover:bg-[#f3e9d2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] active:scale-95"
      >
        <X className="h-3.5 w-3.5" aria-hidden />
        <span className="hidden sm:inline">Exit</span>
      </button>
    </motion.div>
  )
}
