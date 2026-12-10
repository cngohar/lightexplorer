import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Color, DoubleSide, Uniform, type ShaderMaterial } from 'three'
import { ARC_PRESETS, INCH } from '@/data/davy-arc-era'
import { Glow } from '../voltaic/VoltaicParts'
import { HotSpecks } from '../voltaic/VoltaicParticles'
import { APPARATUS_DETAIL, type DetailProps } from '../voltaic/apparatus-detail'
import { archHeight, type ArcRun } from './davy-arc-simulation'

// Bend each ring around the same rising column. Its roots stay on the two
// receding carbon faces even as convection moves the middle of the discharge.
const vertex = `
  uniform float span, rise, radius, time, wander, strand;
  void main() {
    float u = uv.x, a = 6.283185 * uv.y;
    float arch = 4.0 * u * (1.0 - u);
    float wave = sin(8.0*u - time*3.2) + 0.35*sin(19.0*u + time*5.0);
    float height = rise * arch * (1.0 + 0.095 * wander * wave);
    float z = rise * arch * wander * (0.12*sin(10.0*u-time*2.3) + 0.035*sin(21.0*u+time*4.1));
    height += rise * arch * strand * (0.11 + 0.05*sin(12.0*u-time*2.0));
    z += rise * arch * strand * 0.15 * cos(9.0*u+time*2.8);
    float r = radius * (0.48 + 0.52*arch);
    vec3 normal = normalize(vec3(-4.0*rise*(1.0-2.0*u), span, 0.0));
    vec3 p = vec3((u-0.5)*span, height, z) + r*(normal*cos(a) + vec3(0.,0.,sin(a)));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`
const fragment = `
  uniform vec3 tint;
  uniform float opacity;
  void main() {
    gl_FragColor = vec4(tint, opacity);
    #include <colorspace_fragment>
  }
`

function PlasmaTube({ span, rise, radius, strand = 0, opacity = 1, color, moving, segments, sides }: {
  span: number; rise: number; radius: number; strand?: number; opacity?: number; color: string
  moving: boolean; segments: number; sides: number
}) {
  const material = useRef<ShaderMaterial>(null)
  const uniforms = useMemo(() => ({
    span: new Uniform(0), rise: new Uniform(0), radius: new Uniform(0), time: new Uniform(0),
    wander: new Uniform(0), strand: new Uniform(0), opacity: new Uniform(1), tint: new Uniform(new Color()),
  }), [])
  useLayoutEffect(() => {
    if (!material.current) return
    const u = material.current.uniforms
    u.span.value = span
    u.rise.value = rise
    u.radius.value = radius
    u.strand.value = strand
    u.opacity.value = opacity
    u.tint.value.set(color)
    u.wander.value = moving ? 1 : 0
    if (!moving) u.time.value = 0
  }, [span, rise, radius, strand, opacity, color, moving])
  useFrame(({ clock }) => {
    if (moving && material.current) material.current.uniforms.time.value = clock.elapsedTime
  })
  return <mesh><planeGeometry args={[1, 1, segments, sides]} />
    <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} side={DoubleSide}
      transparent forceSinglePass depthWrite={false} toneMapped={false} blending={AdditiveBlending} /></mesh>
}

export function ArcColumn({ run, amps, reduced, quality }: DetailProps & { run: ArcRun; amps: number }) {
  const { arcSegments, radial } = APPARATUS_DETAIL[quality]
  const preset = ARC_PRESETS[run.mode]
  const span = run.gapIn * INCH, rise = archHeight(run.gapIn)
  const radius = 0.00065 + 0.0011 * amps / 13
  const geometry = { span, rise, moving: !reduced && quality !== 'low', segments: arcSegments, sides: Math.ceil(radial / 3) }
  return <group name="Ascending charcoal arch">
    <PlasmaTube {...geometry} radius={radius * 2.7} color={preset.colour} opacity={0.16} />
    <PlasmaTube {...geometry} radius={radius} color={run.mode === 'air' ? '#fff5ce' : '#ead7ff'} />
    {quality === 'high' && [-1, 1].map(side => <PlasmaTube key={side} {...geometry} radius={radius * 0.42}
      strand={side} color={preset.colour} opacity={0.44} />)}
    <Glow at={[0, rise * 0.78, 0]} width={0.025 + span * 1.44} height={0.018 + rise * 1.8} color={preset.colour} opacity={0.42} />
    {geometry.moving && run.mode === 'air' && <HotSpecks at={[0, 0, 0]} halfWidth={span / 2}
      floor={-0.13} quality={quality} speed={0.46} color="#ffd694" />}
    <pointLight position-y={rise} color={preset.colour} intensity={amps * (0.035 + span * 0.65)} distance={1.8} />
  </group>
}
