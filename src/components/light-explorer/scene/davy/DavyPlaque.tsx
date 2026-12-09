import { memo, useEffect, useMemo } from 'react'
import { CanvasTexture, DoubleSide, SRGBColorSpace } from 'three'
type Vec = [number, number, number]

export const Plaque = memo(function Plaque({ text, at, width, tilt = 0, yaw = 0 }: { text: string; at: Vec; width: number; tilt?: number; yaw?: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 640; canvas.height = 96
    const c = canvas.getContext('2d')!
    c.fillStyle = '#e3d4ab'; c.fillRect(0, 0, 640, 96)
    c.strokeStyle = '#8d784e'; c.lineWidth = 3; c.strokeRect(5, 5, 630, 86)
    c.fillStyle = '#332c21'; c.font = '35px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillText(text, 320, 48, 606)
    const tex = new CanvasTexture(canvas); tex.colorSpace = SRGBColorSpace
    return tex
  }, [text])
  useEffect(() => () => texture.dispose(), [texture])
  return <mesh position={at} rotation={[tilt, yaw, 0]}><planeGeometry args={[width, width * 0.15]} /><meshBasicMaterial map={texture} toneMapped={false} side={DoubleSide} /></mesh>
})
