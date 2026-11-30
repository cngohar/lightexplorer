'use client'

import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'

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
  const showHistory = useCallback(() => setShowExplorer(false), [])

  useEffect(() => {
    setShowExplorer(detectWebGL2())
  }, [])

  if (!showExplorer) return children

  return (
    <ExplorerErrorBoundary fallback={children}>
      <Suspense fallback={children}>
        <LightExplorerApp onReadHistory={showHistory} />
        <div hidden>{children}</div>
      </Suspense>
    </ExplorerErrorBoundary>
  )
}
