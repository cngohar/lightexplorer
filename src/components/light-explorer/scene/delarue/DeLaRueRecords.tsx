import { COST_CASES, DELARUE_EVIDENCE, pencePerThousandLumenHours } from '@/data/delarue-era'
import { getSources } from '@/data/sources'
import { BUNHILL, BUNHILL_OS_1872, BUNHILL_TRACE, EDWARDS, SURVEY_INSETS } from '@/data/delarue-survey'
import type { DeLaRueVenue } from '@/lib/store/types'

function Citations({ ids }: { ids: string[] }) {
  return (
    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {getSources(ids).map((s) => (
        <a key={s.id} href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          {s.title}
        </a>
      ))}
    </p>
  )
}
export function EvidenceAudit() {
  return (
    <div className="divide-y divide-[#aa9776]/50">
      {DELARUE_EVIDENCE.map((row) => (
        <details key={row.title} className="py-2.5">
          <summary className="cursor-pointer text-sm font-semibold">
            <span className="mr-2 text-xs font-medium text-[#645941]">{row.label}</span>
            {row.title}
          </summary>
          <p className="mt-2 text-sm leading-relaxed">{row.text}</p>
          <Citations ids={row.sources} />
        </details>
      ))}
    </div>
  )
}
export function CostLedger() {
  return (
    <section>
      <p className="my-3 text-sm leading-relaxed">
        <strong>Simulated · Curatorial comparison.</strong> The ledger uses illustrative operating costs in pence (d)
        and useful light in lumens. Divide pence per hour by lumens and multiply by 1,000.
      </p>
      <dl>
        {COST_CASES.map((c) => (
          <div key={c.name} className="border-t border-[#b9ab90] py-3">
            <dt className="font-semibold">{c.name}</dt>
            <dd className="text-sm">
              {c.inputs} · {c.pencePerHour} d/hour · {c.lumens} lm
            </dd>
            <dd className="mt-1 font-serif text-xl">
              {pencePerThousandLumenHours(c.pencePerHour, c.lumens).toFixed(2)} d{' '}
              <small className="text-sm">per 1,000 lumen-hours</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
function SurveyFigure({ inset: v }: { inset: (typeof SURVEY_INSETS)[DeLaRueVenue] }) {
  const coords = (a: readonly (readonly [number, number])[]) =>
    a.map(([x, y]) => x - v.origin[0] + ',' + (y - v.origin[1])).join(' ')
  return (
    <figure className="my-3">
      <svg
        viewBox={`0 0 ${v.width} ${v.height}`}
        role="img"
        aria-label={v.caption}
        className="mx-auto max-h-[42vh] w-full"
      >
        <image href={v.image} width={v.width} height={v.height} />
        <polygon points={coords(v.outline)} fill="#2d8179" fillOpacity=".19" stroke="#155e59" strokeWidth="1.8" />
        <polyline points={coords(v.crossStreet)} stroke="#9f492c" strokeWidth="2" />
        <rect x="7" y={v.height - 26} width="84" height="21" fill="#f9f3de" />
        <path d={`M13 ${v.height - 11} h${10 / v.metresPerPixel}`} stroke="#302b23" strokeWidth="2" />
        <text x="13" y={v.height - 15} fontSize="8.5" fill="#302b23">
          10 metres
        </text>
      </svg>
      <figcaption className="mt-2">
        {v.caption} Ordnance Survey, 1:1,056. Reproduced with the permission of the National Library of Scotland.
      </figcaption>
    </figure>
  )
}
export function SitePlan({ venue }: { venue: DeLaRueVenue }) {
  const bunhill = venue === 'bunhill-row'
  return (
    <div className="text-sm leading-relaxed">
      <SurveyFigure inset={bunhill ? BUNHILL_OS_1872 : SURVEY_INSETS[venue]} />
      {bunhill ? (
        <>
          <p>
            <strong>Reconstructed assumption · Map-derived estimate.</strong> The numbered frontage measures about{' '}
            {BUNHILL.frontage.toFixed(1)} m and the two sides reach about 11–12 m. Horwood gives approximately{' '}
            {BUNHILL.streetWidth.toFixed(1)} m between frontages. Faden’s 1819 revision gives a similar result. The
            1872 OS gives about 6.2 m along the corner building and 11.3 m across to the church boundary.
          </p>
          <svg
            className="my-2 h-28 w-full"
            viewBox="710 1308 151 76"
            role="img"
            aria-label="Trace of Horwood’s parcel marked 110 and street-width transect"
          >
            <polygon
              points={BUNHILL_TRACE.outline.map((p) => p.join(',')).join(' ')}
              fill="#c1cabc"
              stroke="#245a50"
              strokeWidth="1.5"
            />
            <path d="M794 1341 844 1337" stroke="#9f492c" strokeWidth="2" />
            <g fill="#302b23" fontSize="8">
              <text x="745" y="1353">
                No. 110
              </text>
              <text x="802" y="1330">
                Bunhill Row
              </text>
            </g>
          </svg>
          <p>
            <strong>Reconstructed assumption.</strong> The tenancy is placed on the earlier numbered parcel at Blue
            Anchor Alley. Partitions, façade openings, bench positions and section heights are reconstructed.
          </p>
          <p className="mt-2">
            <strong>Archival gap.</strong> The boundary of the 1840 tenancy is unverified. Reading MS 937 8/4
            catalogues an 1856 exterior. The 1874 Star Works occupied a different block.
          </p>
          <details className="my-3">
            <summary className="cursor-pointer font-semibold">Compare the 1890s OS survey</summary>
            <SurveyFigure inset={SURVEY_INSETS[venue]} />
          </details>
          <Citations
            ids={[
              'horwood-1799',
              'faden-1819',
              'greenwood-1827',
              'stanford-1862',
              'os-bunhill-1872',
              'os-london-1890s',
              'reading-delarue-937',
            ]}
          />
        </>
      ) : (
        <>
          <p>
            <strong>Reconstructed assumption · Map-derived estimate.</strong> About {EDWARDS.frontage.toFixed(1)} m
            along Edwards Street, {EDWARDS.depth.toFixed(1)} m to the rear of the parcel and{' '}
            {EDWARDS.streetWidth.toFixed(1)} m across the street.
          </p>
          <p className="mt-2">
            <strong>Documented (primary).</strong> Baynes’s 1835 lithograph shows the tiered benches, fanlight, two
            gasoliers and central skylight.
          </p>
          <p className="mt-2">
            <strong>Reconstructed assumption.</strong> The original room divisions, ceiling elevations, arrangement
            of the 600 places and stage orientation fit the 1835 image within the later mapped envelope.
          </p>
          <Citations ids={['baynes-1835', 'os-marylebone-1870', 'os-london-1890s', 'ucl-survey-marylebone']} />
        </>
      )}
    </div>
  )
}
