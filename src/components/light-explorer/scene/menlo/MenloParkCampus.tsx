'use client'

import CampusGame from '../edison/EdisonFactory'

export default function MenloParkCampus({ onRendererError }: { onRendererError: () => void }) {
  return <CampusGame era="edison-1879" onRendererError={onRendererError} />
}
