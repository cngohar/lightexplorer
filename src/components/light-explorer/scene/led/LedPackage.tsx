'use client'

import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import {
  LED_EPITAXY_LAYERS,
  LED_ORIGIN_EXHIBITS,
  LED_WHITE_MODES,
  type LedEpitaxyLayerId,
  type LedOriginId,
  type LedProductRecordId,
  type LedSystemPart,
  type LedWhiteMode,
} from '@/data/led-era'

export function OriginExhibitsModel({
  activeId,
  inspected,
  onSelect,
}: {
  activeId: LedOriginId
  inspected: LedOriginId[]
  onSelect?: (id: LedOriginId) => void
}) {
  return (
    <group position={[0, 1.04, 0]}>
      {LED_ORIGIN_EXHIBITS.map((item, idx) => {
        const z = 1.05 - idx * 0.7
        const selected = activeId === item.id
        const seen = inspected.includes(item.id)
        const intensity = selected ? 1.8 * item.relativeLevel + 0.5 : 0.75 * item.relativeLevel + 0.25
        return (
          <group
            key={item.id}
            position={[0, 0, z]}
            onClick={
              onSelect
                ? (e) => {
                    e.stopPropagation()
                    onSelect(item.id)
                  }
                : undefined
            }
          >
            {/* Plinth */}
            <RoundedBox args={[0.72, 0.08, 0.48]} position={[0, 0.04, 0]} radius={0.012} smoothness={2}>
              <meshStandardMaterial color={selected ? '#4a5d70' : seen ? '#384654' : '#2d353e'} roughness={0.5} />
            </RoundedBox>
            {/* Two lead wires */}
            {[-0.04, 0.04].map((lz) => (
              <mesh key={lz} position={[0, 0.14, lz]}>
                <cylinderGeometry args={[0.008, 0.008, 0.14, 8]} />
                <meshStandardMaterial color="#b7bec4" metalness={0.82} roughness={0.28} />
              </mesh>
            ))}
            {/* Epoxy dome / package */}
            {item.id === 'gan-1993' ? (
              <group position={[0, 0.23, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.085, 0.095, 0.12, 20]} />
                  <meshPhysicalMaterial color="#d8ecff" transparent opacity={0.48} roughness={0.12} clearcoat={0.8} />
                </mesh>
                <mesh position={[0, 0.06, 0]}>
                  <sphereGeometry args={[0.085, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshPhysicalMaterial color="#d8ecff" transparent opacity={0.48} roughness={0.12} clearcoat={0.8} />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.055, 0.035, 0.055]} />
                  <meshStandardMaterial color={item.colorHex} emissive={item.colorHex} emissiveIntensity={intensity} />
                </mesh>
              </group>
            ) : (
              <group position={[0, 0.21, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.065, 0.072, 0.1, 16]} />
                  <meshStandardMaterial
                    color={item.colorHex}
                    emissive={item.colorHex}
                    emissiveIntensity={intensity}
                    roughness={0.25}
                    transparent
                    opacity={0.86}
                  />
                </mesh>
                <mesh position={[0, 0.05, 0]}>
                  <sphereGeometry args={[0.065, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial
                    color={item.colorHex}
                    emissive={item.colorHex}
                    emissiveIntensity={intensity}
                    roughness={0.25}
                    transparent
                    opacity={0.86}
                  />
                </mesh>
              </group>
            )}
            {selected && <pointLight position={[0, 0.45, 0]} intensity={0.4 + item.relativeLevel * 1.4} distance={2.5} color={item.colorHex} />}
          </group>
        )
      })}
    </group>
  )
}

const LAYER_COLORS: Record<LedEpitaxyLayerId, string> = {
  sapphire: '#bccbd8',
  buffer: '#859ab0',
  'n-gan': '#4b7fa8',
  active: '#1c7eff',
  'p-gan': '#596bb0',
}

export function NitrideStackModel({
  activeLayer,
  lit,
  onSelectLayer,
}: {
  activeLayer: LedEpitaxyLayerId
  lit: boolean
  onSelectLayer?: (id: LedEpitaxyLayerId) => void
}) {
  return (
    <group position={[0, 1.04, 0]}>
      {/* Left: Representative 1989 Two-Flow MOCVD Quartz Reactor */}
      <group position={[-0.86, 0, 0]}>
        <RoundedBox args={[0.92, 0.06, 0.92]} position={[0, 0.03, 0]} radius={0.012} smoothness={2}>
          <meshStandardMaterial color="#36424d" roughness={0.5} />
        </RoundedBox>
        {/* Horizontal & vertical two-flow gas manifolds */}
        <mesh position={[-0.24, 0.34, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.025, 0.025, 0.42, 12]} />
          <meshStandardMaterial color="#aab5be" metalness={0.82} roughness={0.25} />
        </mesh>
        <mesh position={[0.04, 0.54, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.28, 12]} />
          <meshStandardMaterial color="#aab5be" metalness={0.82} roughness={0.25} />
        </mesh>
        {/* Saddle cradles supporting the quartz chamber */}
        {[-0.08, 0.16].map((cx) => (
          <mesh key={cx} position={[cx, 0.16, 0]}>
            <boxGeometry args={[0.045, 0.2, 0.14]} />
            <meshStandardMaterial color="#7b8792" metalness={0.6} roughness={0.38} />
          </mesh>
        ))}
        {/* Quartz chamber tube */}
        <mesh position={[0.04, 0.34, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.14, 0.14, 0.46, 20]} />
          <meshPhysicalMaterial color="#dff0ff" transparent opacity={0.42} roughness={0.12} clearcoat={0.9} />
        </mesh>
        {/* Heated graphite susceptor inside chamber */}
        <mesh position={[0.04, 0.31, 0]}>
          <boxGeometry args={[0.22, 0.04, 0.14]} />
          <meshStandardMaterial
            color="#3f464d"
            emissive={lit ? '#ff7d2c' : '#000000'}
            emissiveIntensity={lit ? 0.95 : 0}
            roughness={0.5}
          />
        </mesh>
      </group>

      {/* Right: 5-layer simplified semiconductor cross-section */}
      <group position={[0.56, 0, 0]}>
        <RoundedBox args={[1.42, 0.06, 0.92]} position={[0, 0.03, 0]} radius={0.012} smoothness={2}>
          <meshStandardMaterial color="#36424d" roughness={0.5} />
        </RoundedBox>

        {LED_EPITAXY_LAYERS.map((layer, index) => {
          const selected = activeLayer === layer.id
          const y = 0.1 + index * 0.095
          const isActive = layer.id === 'active'
          return (
            <mesh
              key={layer.id}
              position={[0, y, 0]}
              onClick={
                onSelectLayer
                  ? (e) => {
                      e.stopPropagation()
                      onSelectLayer(layer.id)
                    }
                  : undefined
              }
            >
              <boxGeometry args={[1.15 - index * 0.06, 0.072, 0.66 - index * 0.04]} />
              <meshStandardMaterial
                color={isActive && lit ? '#45a3ff' : LAYER_COLORS[layer.id]}
                emissive={isActive && lit ? '#1d82ff' : selected ? '#9ec6ee' : '#000000'}
                emissiveIntensity={isActive && lit ? 3.2 : selected ? 0.35 : 0}
                roughness={layer.id === 'sapphire' ? 0.18 : 0.42}
                metalness={layer.id === 'sapphire' ? 0.08 : 0.24}
              />
            </mesh>
          )
        })}

        {/* Top contact pad */}
        <mesh position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.03, 20]} />
          <meshStandardMaterial
            color="#d8b66c"
            emissive={lit ? '#2e90ff' : '#000000'}
            emissiveIntensity={lit ? 0.75 : 0}
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        {lit && (
          <mesh position={[0, 0.555, 0]}>
            <sphereGeometry args={[0.16, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color="#4ca6ff" transparent opacity={0.42} depthWrite={false} />
          </mesh>
        )}
        {lit && <pointLight position={[0, 0.85, 0]} intensity={2.6} distance={4.5} color="#2c88ff" />}
      </group>
    </group>
  )
}

export function WhiteLightBenchModel({
  mode,
  power,
}: {
  mode: LedWhiteMode
  power: boolean
}) {
  const modeSpec = LED_WHITE_MODES[mode]
  const emissionColor = modeSpec.colorHex
  return (
    <group position={[0, 1.04, 0]}>
      <RoundedBox args={[1.55, 0.06, 0.92]} position={[0, 0.03, 0]} radius={0.012} smoothness={2}>
        <meshStandardMaterial color="#333e48" roughness={0.5} />
      </RoundedBox>

      {/* Left: Single-chip blue / YAG-phosphor conversion cup */}
      <group position={[-0.36, 0.06, 0]}>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.24, 0.18, 0.12, 24]} />
          <meshStandardMaterial color="#b4bdc4" metalness={0.78} roughness={0.24} />
        </mesh>
        {/* InGaN die */}
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.1, 0.03, 0.1]} />
          <meshStandardMaterial
            color="#267eff"
            emissive="#267eff"
            emissiveIntensity={power && mode !== 'rgb-mix' ? 1.8 : 0.15}
          />
        </mesh>
        {/* Yellow YAG phosphor dome when in blue-yag mode */}
        <mesh position={[0, 0.13, 0]}>
          <sphereGeometry args={[0.18, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color={mode === 'blue-yag' ? '#f3cf4c' : '#d8e8f8'}
            emissive={power && mode !== 'rgb-mix' ? emissionColor : '#000000'}
            emissiveIntensity={power && mode !== 'rgb-mix' ? 1.35 : 0}
            transparent
            opacity={mode === 'blue-yag' ? 0.88 : 0.42}
            roughness={0.22}
          />
        </mesh>
      </group>

      {/* Right: RGB 3-emitter color-mixing cluster */}
      <group position={[0.38, 0.06, 0]}>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.1, 24]} />
          <meshStandardMaterial color="#46525d" metalness={0.45} roughness={0.45} />
        </mesh>
        {[
          { x: -0.09, z: 0.05, c: '#ef3a2d' },
          { x: 0.09, z: 0.05, c: '#29c45a' },
          { x: 0, z: -0.09, c: '#247eff' },
        ].map((die) => (
          <mesh key={die.c} position={[die.x, 0.115, die.z]}>
            <boxGeometry args={[0.075, 0.035, 0.075]} />
            <meshStandardMaterial
              color={die.c}
              emissive={die.c}
              emissiveIntensity={power && mode === 'rgb-mix' ? 1.9 : 0.18}
            />
          </mesh>
        ))}
        <mesh position={[0, 0.11, 0]}>
          <sphereGeometry args={[0.2, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#eef2f6"
            emissive={power && mode === 'rgb-mix' ? '#fff3df' : '#000000'}
            emissiveIntensity={power && mode === 'rgb-mix' ? 0.9 : 0}
            transparent
            opacity={0.44}
            roughness={0.28}
          />
        </mesh>
      </group>

      {power && (
        <pointLight
          position={[mode === 'rgb-mix' ? 0.38 : -0.36, 0.65, 0]}
          intensity={2.2}
          distance={4.5}
          color={emissionColor}
        />
      )}
    </group>
  )
}

export function SystemWorkshopModels({
  selectedPart,
  cutaway,
  exploded,
  heatsinkMounted,
  power,
  onSelectPart,
}: {
  selectedPart?: LedSystemPart
  cutaway: boolean
  exploded: boolean
  heatsinkMounted: boolean
  power: boolean
  onSelectPart?: (part: LedSystemPart) => void
}) {
  const gap = exploded ? 0.16 : 0
  const pick = (part: LedSystemPart) =>
    onSelectPart
      ? (e: { stopPropagation: () => void }) => {
          e.stopPropagation()
          onSelectPart(part)
        }
      : undefined
  const glow = (part: LedSystemPart) => (selectedPart === part ? '#7ec3ff' : '#000000')

  return (
    <group position={[0, 1.04, 0]}>
      <RoundedBox args={[1.65, 0.06, 0.92]} position={[0, 0.03, 0]} radius={0.012} smoothness={2}>
        <meshStandardMaterial color="#343f4a" roughness={0.5} />
      </RoundedBox>

      {/* Left: 1996 Representative Conversion Package (kept distinct from 2012 A19) */}
      <group position={[-0.45, 0.06, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.16, 0.18, 0.08, 20]} />
          <meshStandardMaterial color="#485662" roughness={0.5} />
        </mesh>
        {/* Lead frame / leads */}
        {[-0.06, 0.06].map((lx) => (
          <mesh key={lx} position={[lx, 0.12, 0]} onClick={pick('board')}>
            <boxGeometry args={[0.025, 0.14, 0.025]} />
            <meshStandardMaterial color="#c4ccd2" metalness={0.85} roughness={0.22} emissive={glow('board')} emissiveIntensity={0.4} />
          </mesh>
        ))}
        {/* Die */}
        <mesh position={[0, 0.21, 0]} onClick={pick('die')}>
          <boxGeometry args={[0.075, 0.04, 0.075]} />
          <meshStandardMaterial color="#2a82ff" emissive={power ? '#2a82ff' : glow('die')} emissiveIntensity={power ? 1.5 : 0.4} />
        </mesh>
        {/* YAG phosphor epoxy resin */}
        <mesh position={[0, 0.23, 0]} onClick={pick('phosphor')}>
          <sphereGeometry args={[0.11, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#f0c844"
            emissive={power ? '#f8f2d8' : glow('phosphor')}
            emissiveIntensity={power ? 1.2 : 0.35}
            transparent
            opacity={0.78}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Right: 2012 Philips L Prize A19 System Specimen */}
      <group position={[0.42, 0.06, 0]}>
        {/* E26 Screw Base */}
        <mesh position={[0, 0.06, 0]} onClick={pick('base')}>
          <cylinderGeometry args={[0.075, 0.068, 0.12, 20]} />
          <meshStandardMaterial color="#c6a965" metalness={0.78} roughness={0.3} emissive={glow('base')} emissiveIntensity={0.35} />
        </mesh>
        {/* Driver housing */}
        <mesh position={[0, 0.18 + gap * 0.5, 0]} onClick={pick('driver')}>
          <cylinderGeometry args={[0.11, 0.085, 0.12, 20]} />
          <meshStandardMaterial color="#dce0e4" roughness={0.45} emissive={glow('driver')} emissiveIntensity={0.35} />
        </mesh>
        {/* Finned cast-aluminum thermal path / heat sink */}
        {heatsinkMounted && (
          <group position={[0, 0.32 + gap * 1.1, 0]} onClick={pick('thermal')}>
            <mesh>
              <cylinderGeometry args={[0.155, 0.115, 0.16, 16]} />
              <meshStandardMaterial color="#8f9aa3" metalness={0.72} roughness={0.34} emissive={glow('thermal')} emissiveIntensity={0.35} />
            </mesh>
            {Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).map((rot) => (
              <mesh key={rot} rotation-y={rot}>
                <boxGeometry args={[0.33, 0.14, 0.014]} />
                <meshStandardMaterial color="#7d8790" metalness={0.7} roughness={0.38} />
              </mesh>
            ))}
          </group>
        )}
        {/* Internal PCB & LED array */}
        <mesh position={[0, 0.42 + gap * 1.7, 0]} onClick={pick('board')}>
          <cylinderGeometry args={[0.125, 0.125, 0.024, 20]} />
          <meshStandardMaterial color="#3c7356" roughness={0.48} emissive={glow('board')} emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0.45 + gap * 1.9, 0]} onClick={pick('die')}>
          <cylinderGeometry args={[0.075, 0.075, 0.03, 16]} />
          <meshStandardMaterial color="#2f85ff" emissive={power ? '#3c94ff' : glow('die')} emissiveIntensity={power ? 1.8 : 0.4} />
        </mesh>
        {/* Remote yellow phosphor dome & optics diffuser */}
        {(!cutaway || exploded) && (
          <mesh position={[0, 0.56 + gap * 2.5, 0]} onClick={pick('optics')}>
            <sphereGeometry args={[0.165, 24, 18]} />
            <meshPhysicalMaterial
              color="#f2c944"
              emissive={power ? '#ffdf9e' : glow('optics')}
              emissiveIntensity={power ? 1.45 : 0.25}
              roughness={0.28}
              transparent
              opacity={cutaway ? 0.35 : 0.92}
            />
          </mesh>
        )}
      </group>

      {power && <pointLight position={[0.42, 0.95, 0]} intensity={2.1} distance={4.5} color="#ffe3b0" />}
    </group>
  )
}

export function PhotometryTestBayModel({
  productId,
  power,
  dimmer,
  onTogglePower,
}: {
  productId: LedProductRecordId
  power: boolean
  dimmer: number
  onTogglePower?: () => void
}) {
  const output = power ? Math.max(0.1, Math.min(1, dimmer)) : 0
  const isIncandescent = productId === 'incandescent-60w'
  const bulbColor = useMemo(() => (isIncandescent ? '#ffd28e' : '#ffe3af'), [isIncandescent])

  return (
    <group position={[0, 1.04, 0]}>
      <RoundedBox args={[0.92, 0.07, 1.9]} position={[0, 0.035, 0]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color="#404d59" metalness={0.35} roughness={0.48} />
      </RoundedBox>

      {/* Active L Prize / Production LED socket */}
      <group position={[0, 0.07, -0.45]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.14, 0.15, 0.06, 24]} />
          <meshStandardMaterial color="#d2d6d9" roughness={0.46} />
        </mesh>
        {/* E26 base + finned body + yellow phosphor cap */}
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.072, 0.068, 0.1, 20]} />
          <meshStandardMaterial color="#c4a664" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.145, 0.105, 0.14, 18]} />
          <meshStandardMaterial color="#8f98a1" metalness={0.72} roughness={0.34} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <sphereGeometry args={[0.16, 24, 18]} />
          <meshStandardMaterial
            color="#f2c946"
            emissive={!isIncandescent && power ? bulbColor : '#000000'}
            emissiveIntensity={!isIncandescent && power ? output * 1.9 : 0}
            roughness={0.28}
          />
        </mesh>
        {!isIncandescent && power && <pointLight position={[0, 0.68, 0]} intensity={output * 2.8} distance={5} color={bulbColor} />}
      </group>

      {/* 60 W Incandescent Reference Socket */}
      <group position={[0, 0.07, 0.35]}>
        <mesh position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.12, 0.13, 0.06, 20]} />
          <meshStandardMaterial color="#d2d6d9" roughness={0.46} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.068, 0.064, 0.1, 20]} />
          <meshStandardMaterial color="#c6a965" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <sphereGeometry args={[0.145, 22, 16]} />
          <meshPhysicalMaterial
            color="#f4eee2"
            emissive={isIncandescent && power ? '#ffcf88' : '#000000'}
            emissiveIntensity={isIncandescent && power ? output * 1.7 : 0}
            transparent
            opacity={0.75}
            roughness={0.18}
          />
        </mesh>
        {isIncandescent && power && <pointLight position={[0, 0.56, 0]} intensity={output * 2.5} distance={4.5} color="#ffd08a" />}
      </group>

      {/* Instant-on toggle switch block */}
      <group
        position={[-0.28, 0.09, 0.72]}
        onClick={
          onTogglePower
            ? (e) => {
                e.stopPropagation()
                onTogglePower()
              }
            : undefined
        }
      >
        <RoundedBox args={[0.16, 0.08, 0.2]} radius={0.01} smoothness={2}>
          <meshStandardMaterial color="#2a323b" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.06, 0]} rotation-x={power ? -0.38 : 0.38}>
          <boxGeometry args={[0.05, 0.09, 0.03]} />
          <meshStandardMaterial color={power ? '#49b879' : '#c95c4b'} roughness={0.35} />
        </mesh>
      </group>
    </group>
  )
}

export function YardDirectionalModel({
  power,
  aimDeg,
  lens = 'white',
}: {
  power: boolean
  aimDeg: number
  lens?: 'white' | 'green'
}) {
  const rad = (aimDeg * Math.PI) / 180
  const spotX = Math.sin(rad) * 1.85
  const beamColor = lens === 'green' ? '#24df7b' : '#eef5ff'
  return (
    <group>
      {/* Mast */}
      <RoundedBox args={[1.6, 0.16, 0.85]} position={[0, 0.08, 0]} radius={0.02} smoothness={2} castShadow receiveShadow>
        <meshStandardMaterial color="#465360" roughness={0.62} />
      </RoundedBox>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.08, 2.8, 16]} />
        <meshStandardMaterial color="#586775" metalness={0.55} roughness={0.38} />
      </mesh>
      {/* Aimable LED luminaire head */}
      <group position={[0, 2.82, -0.5]} rotation-z={-rad}>
        <RoundedBox args={[0.48, 0.14, 0.34]} radius={0.02} smoothness={2} castShadow>
          <meshStandardMaterial color="#36424d" metalness={0.48} roughness={0.38} />
        </RoundedBox>
        <mesh position={[0, -0.075, 0]}>
          <boxGeometry args={[0.38, 0.02, 0.24]} />
          <meshStandardMaterial
            color={beamColor}
            emissive={power ? beamColor : '#000000'}
            emissiveIntensity={power ? 2.1 : 0}
          />
        </mesh>
        {power && (
          <mesh position={[0, -1.25, 0]}>
            <coneGeometry args={[0.72, 2.35, 24, 1, true]} />
            <meshBasicMaterial color={beamColor} transparent opacity={0.16} depthWrite={false} />
          </mesh>
        )}
      </group>
      {/* Calibration target pad on plaza */}
      <mesh position={[spotX, 0.015, -1.6]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.55, 24]} />
        <meshStandardMaterial
          color={power ? beamColor : '#586470'}
          emissive={power ? beamColor : '#000000'}
          emissiveIntensity={power ? 0.85 : 0}
          roughness={0.6}
        />
      </mesh>
      {power && <pointLight position={[spotX, 0.9, -1.4]} intensity={2.1} distance={4.2} color={beamColor} />}
    </group>
  )
}
