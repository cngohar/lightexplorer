'use client'

import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

const LightExplorerApp = lazy(() => import('@/components/light-explorer/LightExplorerApp'))

class ExplorerErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function detectWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return gl !== null
  } catch {
    return false
  }
}

export default function ExplorerGate({ children }: { children: ReactNode }) {
  const [showExplorer, setShowExplorer] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const guideTrigger = useRef<HTMLElement | null>(null)
  const showHistory = useCallback(() => setShowExplorer(false), [])
  const openGuide = () => {
    guideTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setGuideOpen(true)
  }

  useEffect(() => {
    setShowExplorer(detectWebGL2())
  }, [])

  if (!showExplorer) return children

  return (
    <ExplorerErrorBoundary fallback={children}>
      <Suspense fallback={children}>
        <LightExplorerApp onReadHistory={showHistory} onOpenTextGuide={openGuide} />
        {!guideOpen && <div hidden>{children}</div>}
        <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
          <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] overflow-y-auto bg-[#fffdf6] sm:max-w-5xl"
            onCloseAutoFocus={(event) => { event.preventDefault(); guideTrigger.current?.focus() }}>
            <DialogTitle>Light Explorer text guide</DialogTitle>
            <DialogDescription>Read the history, lamp construction and source records.</DialogDescription>
            {children}
          </DialogContent>
        </Dialog>
      </Suspense>
    </ExplorerErrorBoundary>
  )
}
