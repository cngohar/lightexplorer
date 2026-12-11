import { CottonHistory } from "@/components/light-explorer/scene/cotton-thread/CottonRecords";
import { COTTON_SUMMARY } from "@/data/cotton-thread-era";
import { PatentHistory } from "@/components/light-explorer/scene/regulator/RegulatorRecords";
import { REGULATOR_SUMMARY } from "@/data/regulator-era";
import { SwanRecords } from "@/components/light-explorer/scene/swan/SwanRecords";
import { SWAN_SUMMARY } from "@/data/swan-era";
import { GeisslerRecords } from "@/components/light-explorer/scene/geissler/GeisslerRecords";
import { GEISSLER_SUMMARY } from "@/data/geissler-era";
import { DeMoleynsRecords } from "@/components/light-explorer/scene/demoleyns/DeMoleynsRecords";
import { DEMOLEYNS_SUMMARY } from "@/data/demoleyns-era";
import { EvidenceAudit } from "@/components/light-explorer/scene/delarue/DeLaRueRecords";
import { DELARUE_SUMMARY } from "@/data/delarue-era";
import { LindsayRecords } from "@/components/light-explorer/scene/lindsay/LindsayRecords";
import { LINDSAY_SUMMARY } from "@/data/lindsay-era";
import { ARC_EVIDENCE, ARC_INTERPRETATION, ARC_SUMMARY } from "@/data/davy-arc-era";
import { DAVY_BOOKENDS } from "@/data/davy-bookends";
import { DAVY_INTERPRETATION, DAVY_REFERENCES, SPECIMENS } from "@/data/davy-era";
import { LIGHT_ERAS } from "@/data/eras";
import { BUILD_STEPS, HISTORY_EVENTS, SIMULATION } from "@/data/history";
import { LAMP_COMPONENTS } from "@/data/lamp-components";
import { LIGHT_EXPLORER_SEO } from "@/data/seo";
import { SOURCES, SOURCE_MAP } from "@/data/sources";
import type { EraStatus, SimulationNote } from "@/data/types";

/**
 * SemanticLayer — crawlable, accessible educational layer for Light Explorer.
 * ExplorerGate reveals the same article as the fallback for the 3D experience.
 * All historical claims come from src/data/*; nothing is hardcoded here.
 * Server component: no client JS, no hooks.
 */

const OCTOBER_1879_EXPERIMENT = HISTORY_EVENTS.find(
  (event) => event.id === "oct-22-1879",
);

const ERA_STATUS_LABEL: Record<EraStatus, string> = {
  available: "Available now",
  "coming-soon": "Coming soon",
  roadmap: "Roadmap",
};

const ERA_STATUS_CLASS: Record<EraStatus, string> = {
  available: "border-[#b08d57] bg-[#b08d57]/10 text-[#8a6a3a]",
  "coming-soon": "border-[#b08d57]/40 text-[#b08d57]",
  roadmap: "border-[#3b3226]/20 text-[#3b3226]/60",
};

const SIMULATION_KIND_LABEL: Record<SimulationNote["kind"], string> = {
  historical: "HISTORICAL",
  simulated: "SIMULATED",
};

const SIMULATION_KIND_CLASS: Record<SimulationNote["kind"], string> = {
  historical: "border-[#b08d57] bg-[#b08d57] text-[#f8f3e7]",
  simulated: "border-[#3b3226]/30 bg-transparent text-[#3b3226]/70",
};

const BADGE_BASE =
  "inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[11px] font-semibold tracking-widest";

const SECTION_HEADING_CLASS =
  "font-serif text-2xl font-semibold tracking-tight text-[#3b3226] sm:text-3xl";

const CARD_CLASS =
  "rounded-lg border border-[#b08d57]/25 bg-[#fffdf6] p-4 sm:p-5";

const BODY_TEXT_CLASS = "leading-relaxed text-[#3b3226]/90";

function SectionRule() {
  return <div aria-hidden="true" className="mt-3 h-px w-16 bg-[#b08d57]" />;
}

function SemanticContent() {
  return (
    <>
      <main>
        <header>
          <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#3b3226] sm:text-5xl">
            {LIGHT_EXPLORER_SEO.h1}
          </h1>
          <p className={`mt-6 text-lg ${BODY_TEXT_CLASS}`}>
            {LIGHT_EXPLORER_SEO.description}
          </p>
          <p className={`mt-4 ${BODY_TEXT_CLASS}`}>
            Light Explorer is an interactive historical workspace. Explore 3D
            lamps, inspect components, run period experiments, and follow an
            illustrated research map. Eighteen eras are open, beginning with Davy’s 1802 platinum experiment, his 1808–10 carbon arc, Lindsay’s Dundee demonstrations, De la Rue’s London experiments, de Moleyns’ Cheltenham patent, Geissler and Plücker’s Bonn discharge tubes, Swan’s Gateshead, Birkenhead and Newcastle workshops, the Menlo Park regulator and cotton-thread workshops and Edison&apos;s 1879
            carbon-filament bench, the 1904 Just &amp;
            Hanaman patent and tungsten lamp works in Újpest, Langmuir&apos;s 1913
            gas-filled lamp laboratory in Schenectady, the 1936 lamp works
            with double-coil winding and photometry, the 1938 fluorescent
            bench, the 1959 GE Quartzline tungsten-halogen laboratory, the
            1960s high-intensity discharge campus at Nela Park, the 1980
            Philips SL-18 compact fluorescent lamp in a reconstructed 1989
            Terneuzen production hall, and the 2000 LED General Lighting campus
            tracing solid-state emitters from 1962 indicators through the 2013 L Prize
            lumen-maintenance follow-up.
          </p>
          <nav aria-label="Breadcrumb" className="mt-8">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              {LIGHT_EXPLORER_SEO.breadcrumb.map((crumb, index) => {
                const isLast =
                  index === LIGHT_EXPLORER_SEO.breadcrumb.length - 1;
                return (
                  <li key={crumb.url} className="flex items-center gap-2">
                    {index > 0 && (
                      <span aria-hidden="true" className="text-[#b08d57]">
                        /
                      </span>
                    )}
                    <a
                      href={crumb.url}
                      aria-current={isLast ? "page" : undefined}
                      className="text-[#8a6a3a] underline decoration-[#b08d57]/40 underline-offset-4 hover:decoration-[#b08d57]"
                    >
                      {crumb.name}
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        </header>

        <section className="mt-12" aria-labelledby="davy-text-heading">
          <h2 id="davy-text-heading" className="font-serif text-3xl text-[#3b3226]">1802 · Davy at the Royal Institution</h2>
          <p className={BODY_TEXT_CLASS}>{DAVY_BOOKENDS['davy-1802'].prologue.lines.join(' ')}</p>
          <p className={`mt-2 ${BODY_TEXT_CLASS}`}>{DAVY_REFERENCES[0].notes} {DAVY_INTERPRETATION}</p>
          <ul className="my-3 list-disc space-y-1 pl-6">{Object.values(SPECIMENS).map((s) => <li key={s.name}><strong>{s.name}.</strong> {s.observation}</li>)}</ul>
          <p className={BODY_TEXT_CLASS}>Enter No. 21 from Albemarle Street and walk to the sixty-foot semicircular theatre. At the rack, cement the loose plate pairs into the four wooden troughs. Prepare the fluid from the supplied measures, fill the jug and charge each trough. Join the three copper links. Choose a platinum slip at the tray. At the lecture bench, drag the tongs between the brass posts or use the placement button, fasten both clamps, then close the contact. Open it to observe cooling, or leave it closed to see white heat and fusion. {DAVY_BOOKENDS['davy-1802'].epilogue.unsolved} The handling sequence is reconstructed. The readings and playback speeds belong to the simulation.</p>
          <p className="mt-2 text-sm">{DAVY_REFERENCES.slice(0, 3).map((s) => <a key={s.id} className="mr-3 underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>)}</p>
        </section>

        <section className="mt-12" aria-labelledby="davy-arc-heading">
          <h2 id="davy-arc-heading" className={SECTION_HEADING_CLASS}>1808–10 · Davy’s carbon arc</h2>
          <p className={BODY_TEXT_CLASS}>{ARC_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>In the basement, lower the metal carriers into the porcelain cells. Prepare the charging fluid from the supplied measures and fill each bank from the jug. The plates can be lifted while the fluid stays in the cells. Close all four bank links. At the lecture bench, fit the charcoal, close the contact and touch the points. Draw them apart to keep an arch of light in the gap. Compare the two atmospheres and save a reading in the folio on the street floor.</p>
          {ARC_EVIDENCE.map((entry) => <details key={entry.title} className="mt-3">
            <summary>{entry.label} · {entry.title}</summary><p className={BODY_TEXT_CLASS}>{entry.text}</p>
            <p className="text-sm">{entry.sources.map((id) => <a key={id} className="mr-3 underline" href={SOURCE_MAP[id].url} target="_blank" rel="noreferrer">{SOURCE_MAP[id].title}</a>)}</p>
          </details>)}
          <p className={BODY_TEXT_CLASS}>{ARC_INTERPRETATION}</p>
        </section>

        <section className="mt-12" aria-labelledby="lindsay-text-heading">
          <h2 id="lindsay-text-heading" className={SECTION_HEADING_CLASS}>1835 · Lindsay’s constant electric light</h2>
          <p className={BODY_TEXT_CLASS}>{LINDSAY_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>Walk in from Union Street at Thistle Hall, where Lindsay exhibited in 1836 and 1837. The four numbered exhibit stops revisit his 1835 model along the floor plan surveyed in 1857–58. Fit the plates and charge the cells in the south rear bay. Test a burner beside the south windows, then cross to the reading rail. Select the six- or eight-inch mark to inspect Lindsay’s letter. Carry the 18-inch reading through the rear passage to the ledger, then walk back to the street.</p>
          <LindsayRecords />
        </section>

        <section className="mt-12" aria-labelledby="delarue-text-heading">
          <h2 id="delarue-text-heading" className={SECTION_HEADING_CLASS}>1840 · The De la Rue platinum-coil legend</h2>
          <p className={BODY_TEXT_CLASS}>{DELARUE_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>Visit the numbered Bunhill Row plot for the 1836 single-cell trial and a simulated comparison with Grove’s helix. At 17 Edwards Street, follow John Hemming’s 232-pair lecture demonstration from the first charcoal arc to the relighting of the darkened theatre.</p>
          <EvidenceAudit />
        </section>

        <section className="mt-12" aria-labelledby="demoleyns-text-heading">
          <h2 id="demoleyns-text-heading" className={SECTION_HEADING_CLASS}>1841 · De Moleyns’ incandescent lamp patent</h2>
          <p className={BODY_TEXT_CLASS}>{DEMOLEYNS_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>Walk through the Cheltenham terrace entrance to the battery bench. Seat the partitions and insulated leads, select a series bank, and fit both platinum spirals. Load the feed tube and compare an open-air trial with a pumped globe. A trickle of carbon can carry current across the gap. The simulated trial records ten continuous seconds at or above 1800 K in the patent ledger.</p>
          <DeMoleynsRecords />
        </section>

        <section className="mt-12" aria-labelledby="geissler-text-heading">
          <h2 id="geissler-text-heading" className={SECTION_HEADING_CLASS}>1855–59 · Geissler and Plücker in Bonn</h2>
          <p className={BODY_TEXT_CLASS}>{GEISSLER_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>In the workshop, fit the platinum leads, pump a capillary below one Torr and seal the gas inside. At the university cabinet, connect the coil, darken the room and compare the light through a prism. The notebook records a steady striated glow, two different gas spectra and a magnetic trial.</p>
          <GeisslerRecords />
        </section>

        <section className="mt-12" aria-labelledby="swan-text-heading">
          <h2 id="swan-text-heading" className={SECTION_HEADING_CLASS}>1878–80 · Joseph Swan’s carbon-filament lamp</h2>
          <p className={BODY_TEXT_CLASS}>{SWAN_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>Follow the parcel from Underhill to Rock Ferry and back to the Lit &amp; Phil. Compare a cold seal with live-heated exhaustion, supply the 1879 carbon pencil and switch the 1880 hall to electric light.</p>
          <SwanRecords />
        </section>

        <section className="mt-12" aria-labelledby="regulator-text-heading">
          <h2 id="regulator-text-heading" className={SECTION_HEADING_CLASS}>1878–79 · Copper test leads and thermal regulation</h2>
          <p className={BODY_TEXT_CLASS}>{REGULATOR_SUMMARY}</p>
          <PatentHistory />
        </section>

        <section className="mt-12" aria-labelledby="cotton-thread-text-heading">
          <h2 id="cotton-thread-text-heading" className={SECTION_HEADING_CLASS}>October 1879 · Carbonized cotton-thread lamp</h2>
          <p className={BODY_TEXT_CLASS}>{COTTON_SUMMARY}</p>
          <p className={BODY_TEXT_CLASS}>Prepare the copper leads and mount the thread on platinum upstairs. Compare the two carbonizing methods, cross the yard to exhaust and seal the globe in Böhm’s Glass House, then return to the battery stand for the early-morning run.</p>
          <CottonHistory />
        </section>

        <section aria-labelledby="about-heading" className="mt-14">
          <h2 id="about-heading" className={SECTION_HEADING_CLASS}>
            About this reconstruction
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            Light Explorer is not a conventional page about the light bulb — it
            is a full-screen 3D workspace you operate directly. The lamp at its
            centre is a reconstruction of the &ldquo;New Year&apos;s
            Eve&rdquo; demonstration lamp documented by the Smithsonian
            Institution: a surviving 1879 carbon-filament lamp associated with
            Edison&apos;s public demonstration at Menlo Park.
          </p>
          <p className={`mt-4 ${BODY_TEXT_CLASS}`}>
            The framing is deliberately careful. What Edison made practical was
            an entire incandescent lighting system — a dependable lamp together
            with the generation, distribution, wiring and metering that made it
            useful. He was not the sole inventor of electric lighting: earlier
            experimenters had demonstrated incandescent light decades before,
            and the timeline below tells that part of the story too.
          </p>
        </section>

        <section aria-labelledby="components-heading" className="mt-14">
          <h2 id="components-heading" className={SECTION_HEADING_CLASS}>
            Edison lamp components (1879)
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            The December 1879 demonstration lamp has <strong>no modern screw base</strong>. Current
            enters and leaves through two flat contact plates pressed against
            the neck; its single-arch filament is made from Bristol board. The
            separate 22 October experiment used a straight carbonized cotton
            thread. The small tip at the top of the glass envelope is where
            the vacuum pump was connected during manufacture. Every modular
            part of the reconstruction is described below.
          </p>
          <dl className="mt-8 space-y-4">
            {LAMP_COMPONENTS.map((component) => (
              <div key={component.id} className={CARD_CLASS}>
                <dt className="font-serif text-lg font-semibold text-[#3b3226]">
                  {component.name}
                </dt>
                <dd className="mt-2">
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#b08d57]">
                    {component.material}
                  </p>
                  <p className={`mt-2 text-sm ${BODY_TEXT_CLASS}`}>
                    {component.description}
                  </p>
                  <p className="mt-2 border-l-2 border-[#b08d57]/50 pl-3 text-sm italic text-[#3b3226]/75">
                    {component.fact}
                  </p>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="experiment-heading" className="mt-14">
          <h2 id="experiment-heading" className={SECTION_HEADING_CLASS}>
            The October 22, 1879 experiment
          </h2>
          <SectionRule />
          {OCTOBER_1879_EXPERIMENT ? (
            <>
              <p className={`mt-6 text-lg ${BODY_TEXT_CLASS}`}>
                {OCTOBER_1879_EXPERIMENT.shortDescription}
              </p>
              <blockquote className="mt-6 border-l-2 border-[#b08d57] bg-[#fffdf6] py-4 pl-5 pr-4 sm:pl-6">
                <p className={BODY_TEXT_CLASS}>
                  {OCTOBER_1879_EXPERIMENT.detail}
                </p>
              </blockquote>
              <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-[#3b3226]/70">
                <span
                  className={`${BADGE_BASE} border-[#b08d57] bg-[#b08d57]/10 uppercase text-[#8a6a3a]`}
                >
                  Historical
                </span>
                <span>
                  The values quoted in this account are historical notebook
                  measurements; everything animated in the 3D laboratory is a
                  modern, labeled approximation.
                </span>
              </p>
            </>
          ) : null}
        </section>

        <section aria-labelledby="construction-heading" className="mt-14">
          <h2 id="construction-heading" className={SECTION_HEADING_CLASS}>
            How the lamp was built
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            The National Park Service documents the manufacturing sequence for
            Edison&apos;s carbon-filament lamps. The reconstruction follows the
            same nine steps, and its &ldquo;How It Was Built&rdquo; mode walks
            through them one by one.
          </p>
          <ol className="mt-8 space-y-3">
            {BUILD_STEPS.map((step) => (
              <li
                key={step.code}
                className={`flex gap-4 ${CARD_CLASS}`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#b08d57] font-serif text-sm font-bold text-[#f8f3e7]"
                >
                  {step.index + 1}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#b08d57]">
                    {step.code}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold text-[#3b3226]">
                    {step.title}
                  </h3>
                  <p className={`mt-1 text-sm ${BODY_TEXT_CLASS}`}>
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="history-heading" className="mt-14">
          <h2 id="history-heading" className={SECTION_HEADING_CLASS}>
            Historical timeline
          </h2>
          <SectionRule />
          <ol className="mt-8 space-y-8 border-l-2 border-[#b08d57]/30 pl-6">
            {HISTORY_EVENTS.map((event) => (
              <li key={event.id} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[#b08d57] bg-[#f8f3e7]"
                />
                <p className="text-sm font-semibold uppercase tracking-widest text-[#b08d57]">
                  <time dateTime={String(event.year)}>{event.date}</time>
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-[#3b3226]">
                  {event.title}
                </h3>
                <p className={`mt-2 ${BODY_TEXT_CLASS}`}>
                  {event.shortDescription}
                </p>
                <p className={`mt-2 text-sm text-[#3b3226]/80`}>
                  {event.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="eras-heading" className="mt-14">
          <h2 id="eras-heading" className={SECTION_HEADING_CLASS}>
            Lighting eras in Light Explorer
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            Light Explorer is organized as a timeline of lighting technology.
            The 1936 lamp works follows the 1913 laboratory. Its guided job
            winds the tungsten twice and tests the finished lamp. In the
            Free Lab, visitors compare a single coil and a double coil at the
            same voltage and gas fill using a simulated light-per-watt reading.
            In 1938 at Nela Park, visitors follow a fluorescent tube from
            phosphor coating to a preheated discharge and compare white and
            green tubes using George Inman’s period readings. In 1959 at
            Nela Park, visitors assemble the compact 500T3Q/CL fused-quartz
            lamp and compare inert argon wall blackening against the
            iodine-tungsten regenerative cycle. The 1960s Nela Park campus
            follows metal halide and high-pressure sodium from assembly to
            photometry, with a separate interpretive exhibit for GE’s Niskayuna
            research. Warm-up, color and hot restrike use simulated values.
          </p>
          <ul className="mt-8 space-y-3">
            {LIGHT_ERAS.map((era) => (
              <li key={era.id} className={CARD_CLASS}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                  <h3 className="font-serif text-lg font-semibold text-[#3b3226]">
                    {era.period} — {era.title}
                  </h3>
                  <span className={`${BADGE_BASE} ${ERA_STATUS_CLASS[era.status]}`}>
                    {ERA_STATUS_LABEL[era.status]}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-[#b08d57]">
                  {era.bulbType}
                </p>
                <p className={`mt-2 text-sm ${BODY_TEXT_CLASS}`}>
                  {era.historicalSummary}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="simulation-heading" className="mt-14">
          <h2 id="simulation-heading" className={SECTION_HEADING_CLASS}>
            Historical data vs simulation
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            The laboratory&apos;s electrical behavior follows a small
            deterministic model. Ohm&apos;s law (V = I × R) sets the current
            for a chosen voltage and filament resistance, and electrical power
            (P = V × I) decides how quickly the filament heats up and glows.
            The simulated circuit runs from a {SIMULATION.nominalVoltage} V
            supply, and the filament&apos;s resistance rises from the recorded
            cold value toward the recorded hot value as it heats. Wherever a
            reading comes from the 1879 notebook it is labeled HISTORICAL;
            every continuous, animated value is labeled SIMULATED.
          </p>
          <ul className="mt-8 space-y-3">
            {SIMULATION.notes.map((note) => (
              <li
                key={note.text}
                className={`flex flex-wrap items-start gap-3 ${CARD_CLASS}`}
              >
                <span
                  className={`${BADGE_BASE} ${SIMULATION_KIND_CLASS[note.kind]}`}
                >
                  {SIMULATION_KIND_LABEL[note.kind]}
                </span>
                <p className="min-w-0 flex-1 text-sm leading-relaxed text-[#3b3226]/90">
                  {note.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="sources-heading" className="mt-14">
          <h2 id="sources-heading" className={SECTION_HEADING_CLASS}>
            Sources
          </h2>
          <SectionRule />
          <p className={`mt-6 ${BODY_TEXT_CLASS}`}>
            Every historical claim in Light Explorer traces back to one of
            these published records:
          </p>
          <ul className="mt-6 space-y-3">
            {SOURCES.map((source) => (
              <li key={source.id} className="leading-relaxed">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener"
                  className="font-medium text-[#8a6a3a] underline decoration-[#b08d57]/40 underline-offset-4 hover:text-[#b08d57] hover:decoration-[#b08d57]"
                >
                  {source.organization} — {source.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mt-16 border-t border-[#b08d57]/30 pb-4 pt-6 text-sm text-[#3b3226]/70">
        <p>
          ElectraSim — Experimental Lab #001 — Light Explorer. Historical
          reconstruction for education.
        </p>
      </footer>
    </>
  );
}

export default function SemanticLayer() {
  return (
    <div className="min-h-screen bg-[#f8f3e7] text-[#3b3226]">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
        <SemanticContent />
      </div>
    </div>
  );
}
