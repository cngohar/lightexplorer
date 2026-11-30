import { CatmullRomCurve3, Vector3 } from 'three'

// shortcut: illustrative radii and turn counts, use artifact measurements for a scale replica.
export function coiledCoilPath(start: Vector3, end: Vector3, outerRadius: number, innerRadius: number) {
  const length = start.distanceTo(end)
  const axis = end.clone().sub(start).normalize()
  const perpendicular = Math.abs(axis.z) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1)
  const radial = perpendicular.cross(axis).normalize()
  const lateral = axis.clone().cross(radial)
  const points = Array.from({ length: 401 }, (_, index) => {
    const fraction = index / 400
    const outerAngle = fraction * Math.PI * 2 * 4
    const innerAngle = fraction * Math.PI * 2 * 48
    const normal = radial.clone().multiplyScalar(Math.cos(outerAngle)).addScaledVector(lateral, Math.sin(outerAngle))
    const tangent = axis.clone().multiplyScalar(length)
      .addScaledVector(radial, -Math.sin(outerAngle) * outerRadius * 8 * Math.PI)
      .addScaledVector(lateral, Math.cos(outerAngle) * outerRadius * 8 * Math.PI)
    const binormal = tangent.cross(normal).normalize()
    const taper = Math.min(1, fraction * 28, (1 - fraction) * 28)
    return start.clone().lerp(end, fraction)
      .addScaledVector(normal, taper * (outerRadius + innerRadius * Math.cos(innerAngle)))
      .addScaledVector(binormal, taper * innerRadius * Math.sin(innerAngle))
  })
  return new CatmullRomCurve3(points)
}
