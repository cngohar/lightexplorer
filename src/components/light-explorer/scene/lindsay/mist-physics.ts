// The nozzle faces the burner. Intersect the spray with the outside of the
// tube, then let the intercepted droplets run down the glass under gravity.
export function sampleMist(out: { x: number; y: number; z: number }, phase: number, seed: number, glass: boolean) {
  const x0 = -0.212, z0 = -0.145, radius = 0.085
  const dx = 0.262 + 0.024 * Math.cos(seed * 9), dz = 0.195 + 0.046 * Math.sin(seed * 13)
  let flight = phase
  if (glass) {
    const a = dx*dx + dz*dz, b = x0*dx + z0*dz
    const hit = (-b - Math.sqrt(Math.max(0, b*b - a*(x0*x0 + z0*z0 - radius*radius)))) / a
    flight = Math.min(flight, hit)
  }
  out.x = x0 + dx * flight
  out.z = z0 + dz * flight
  out.y = Math.max(0.046, 0.132 + (0.13 + seed*0.055)*flight - 0.19*flight*flight - 0.36*(phase-flight)**2)
}
