import JsonLd from '@/components/light-explorer/seo/JsonLd'
import SemanticLayer from '@/components/light-explorer/seo/SemanticLayer'
import ExplorerGate from '@/components/light-explorer/ExplorerGate'

/**
 * Light Explorer — Edison Light Explorer (Experimental #001).
 * The immersive 3D application owns the viewport; the semantic layer
 * below guarantees crawlable, accessible educational content
 * independent of WebGL (plan §46, §49.9).
 */
export default function Home() {
  return (
    <>
      <JsonLd />
      <ExplorerGate>
        <SemanticLayer />
      </ExplorerGate>
    </>
  )
}
