# 1936 Coiled-Coil Incandescent Era — Historical Research & Implementation Plan

**Purpose:** Document why Light Explorer’s `1936` era (`incandescent-era`) currently renders only three small brick buildings in a horizontal row, establish a source-verified historical baseline for **mid-1930s coiled-coil incandescent lamp manufacturing and factory layout**, and define a concrete implementation plan to upgrade `1936` to the same historical-record standard used by the `1879`, `1904`, `1913`, `1962`, `1980`, and `2000` eras.

Every architectural, technical, and chronological claim below is tagged by evidence class so gameplay never presents an inferred layout, later catalog update, or educational simulation as a measured 1936 specification.

---

## 1. Evidence Rules (Matching the 1879, 1913 & 1960s Standard)

Track evidence **per claim** (existence, function, date, dimensions, placement, appearance):
- **DOCUMENTED** — established directly by dated primary records (granted patents with filing/priority/issue dates, National Register nominations, period technical papers, museum collections, or documented historical company records).
- **APPROXIMATE** — supported by near-period industry histories (e.g., Bright 1949; Lamptech; Corning/ASME machinery histories), archival site descriptions, or period catalog ranges without exact factory blueprints or lamp tolerances.
- **INTERPRETIVE / MISSING / GAP** — not established in reviewed open records (e.g., exact room-by-room floor plans of a specific 1936 Euclid Lamp Works / Cleveland Lamp Works bay, exact proprietary argon–nitrogen percentages per wattage, or gameplay-adapted routes and simplified benches). Must be explicitly labeled in the in-app **Campus Records** (`EvidenceLedger` pattern).

---

## 2. Root Cause: Why 1936 Currently Has Only Three Buildings in a Row

In the current codebase, the 1936 era (`incandescent-era`) has **no dedicated 3D campus layout, architecture, or laboratory room**. It reuses the **1879 Menlo Park 3-building row** and the **1913 Schenectady Free-Lab room**:

1. **Hardcoded 3-building horizontal row ([campus-layout.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/campus-layout.ts#L4-L108)):**
   - `BUILDINGS` defines three fixed footprints along one east–west row facing `+z` toward a single yard path (`YARD_PATH = 7.5`, `DOOR_Z = 5.95`, `GATE = 6.3`):
     - `lab`: `x: -13.4, z: 0`
     - `glass`: `x: 0, z: -1.1`
     - `shop`: `x: 13.4, z: -2.85`
   - `buildingAtX`, `areaAt`, `canWalk`, and `routeBetween` hardcode those exact three `x` bands (`Math.abs(x - BUILDINGS[id].x) < 6.02`) and one south walkway.
2. **Shared 3-shed exterior/interior geometry ([CampusScene.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/CampusScene.tsx#L50-L278)):**
   - `Exterior` and `Interior` render the same three `12 m × 12 m` brick blocks for `tungsten` (1904), `langmuir` (1913), `incandescent-era` (1936), `fluorescent` (1938), and `halogen` (1959).
   - For `incandescent-era`, `IndustrialYard` (`american={false}`) only adds decorative background blocks at `z = -17`, two smokestacks, and a foreground rail spur at `z = 10.75`.
3. **Name/tint-only overrides ([campus-scenarios.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/campus-scenarios.ts#L85-L216)):**
   - `incandescent` calls `modern('incandescent-era')` and only overrides labels and wall trims:
     - `lab` (`x: -13.4`) → **Assembly & Photometry Hall** (`TEST`)
     - `glass` (`x: 0`) → **Glass & Gas Works** (`GLASS`)
     - `shop` (`x: 13.4`) → **Coil Production Shop** (`COILS`)
   - Its mini-map ([CampusHud.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/CampusHud.tsx#L11-L73)) hardcodes `LAYOUT = ['lab', 'glass', 'shop']` in a horizontal row.
4. **Reused 1913 Free-Lab room and 1913 lamp shell ([EdisonFactory.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/EdisonFactory.tsx#L235), [LangmuirLaboratory.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/langmuir/LangmuirLaboratory.tsx#L24-L53), [GasLamp.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/langmuir/GasLamp.tsx#L43-L60)):**
   - Entering the Free Lab for `incandescent-era` renders `<LangmuirLaboratory incandescent={true} />`, reusing the 1913 Schenectady room shell ([Room.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/langmuir/Room.tsx)) and the 1913 spherical tip-sealed lamp shell rather than a 1936 inside-frosted, tipless, Dumet-stem coiled-coil lamp.
   - This shared 3-building template reuse (across 1936, 1938, and 1959) was also flagged in [COMBINED-AUDIT-REPORT.md](file:///home/ali-gohar/light-explorer/docs/project/COMBINED-AUDIT-REPORT.md#L39).

---

## 3. Historical Research: How a 1936 Coiled-Coil Bulb Was Actually Built

### 3.1 Chronology & Historical Context (1913–1941)

| Date | Milestone | Evidence Class & Source |
| --- | --- | --- |
| **1913 / 1917** | Early concepts/patents for double-coiled tungsten filaments (e.g., Burnie Lee Benbow, US 1,247,068) existed, but lacked sag-resistant tungsten metallurgy and continuous stabilization machinery for general-service life. | **DOCUMENTED / APPROXIMATE** ([US 1,247,068](https://patents.google.com/patent/US1247068A/en); Lamptech coiled-coil history) |
| **May 18, 1915** | **Byron E. Eldred** granted **US 1,140,136** for **Dumet** composite wire (copper-clad nickel–iron core matching soda-lime glass thermal expansion), replacing platinum lead-in wires in hermetic stem seals. | **DOCUMENTED** ([US 1,140,136](https://patents.google.com/patent/US1140136A/en)) |
| **Mar. 21, 1922** | **Aladar Pacz** granted **US 1,410,499** (*Metal and its manufacture*) for **non-sag doped tungsten** (potassium–silicon–aluminum refractory additives producing interlocking elongated crystal grains that resist high-temperature sag). | **DOCUMENTED** ([US 1,410,499](https://patents.google.com/patent/US1410499A/en)) |
| **July 25, 1922** | **Loris E. Mitchell & Arthur J. White** (foremen at Nela Park, c. 1915–1919) granted **US 1,423,956** for **tipless incandescent lamp construction** (exhausting through a central tube inside the stem instead of a crown exhaust tip). | **DOCUMENTED** ([US 1,423,956](https://patents.google.com/patent/US1423956A/en)) |
| **1925 (patent Oct. 16, 1928)** | **Marvin Pipkin** develops **inside frosting** in 1925 (application filed **June 29, 1925**; granted **US 1,687,510** Oct. 16, 1928) using a two-step acid etch (coarse etch followed by a smoothing wash to round micro-pits and preserve bulb strength). | **DOCUMENTED** ([US 1,687,510](https://patents.google.com/patent/US1687510A/en)) |
| **1926 / 1932–1934** | **Corning Glass Works** (William J. Woods & David E. Gray) perfects the **ribbon machine** (1926). The Henry Ford’s **1928** machine runs at **10 blanks/sec** (~864,000/day), while **ASME** records later ribbon machines reaching **up to 2,000 bulbs/min** (~2.88M/day). GE’s **New Pitney Glass Works** opens in **1932**, installs its first ribbon machine in **1933**, and scales into full production afterward. | **DOCUMENTED / APPROXIMATE** (ASME; The Henry Ford; Corning Museum of Glass, William S. Kahlson Papers) |
| **1924 / 1927 / 1933** | Secondary lighting histories report an experimental coiled-coil GLS built at Osram-GEC’s Hirst lab (**1924**, Lamptech), GE coiled-coil projection lamps (**1927**), and an experimental 230 V 40 W coiled-coil GLS in Britain (**1933**, withdrawn due to sag/short life). *(Wikipedia also mentions Miura in 1921; unverified in primary sources here.)* | **APPROXIMATE** (Lamptech coiled-coil history) |
| **1934 (Europe)** | **Osram** solves filament stabilization and launches commercial coiled-coil GLS lamps in Europe; ELMA introduces its two-digit monthly date-coding system in May 1934 initially for coiled-coil GLS lamps. | **APPROXIMATE** (Lamptech coiled-coil history) |
| **Nov. 8, 1934 / Jan. 12, 1937** | **Rolland M. Zabel** (**Hygrade Sylvania Corp.**) files US App. 752,016 (Nov. 8, 1934), granted **US 2,067,746** (Jan. 12, 1937; UK counterpart **GB 465,119A**), teaching two-mandrel coiled-coil manufacture (primary molybdenum + secondary non-refractory/steel mandrel) with differential heat treatments. | **DOCUMENTED** ([US 2,067,746](https://patents.google.com/patent/US2067746A/en); [GB 465,119A](https://patents.google.com/patent/GB465119A/en)) |
| **July 18, 1934 / Mar. 17, 1936** | **Colin J. Smithells** (working at **British GEC**, Wembley/Middlesex, UK) files British priority (July 18, 1934) and US application (July 1, 1935), granted **US 2,034,540** on **March 17, 1936** (assigned in the U.S. to **General Electric Company**, NY): describes continuous **1,500–1,600 °C reducing-atmosphere (H₂) heat-treatment** (<1 minute dwell) of double-coiled tungsten on its mandrels. *(Keep exact temperature/dwell figures tagged **APPROXIMATE** as Smithells’ disclosed example rather than universal industry parameters.)* | **DOCUMENTED / APPROXIMATE** ([US 2,034,540](https://patents.google.com/patent/US2034540A/en)) |
| **1936–1937 (U.S. & Japan)** | **General Electric (Mazda)** and allied manufacturers scale coiled-coil filaments into standard household GLS lines (Hakunetsusha/Toshiba masters mass-production coiling in 1936). Lamptech reports efficacy gains over single-coil argon lamps of roughly **~10% (100 W)**, **~15% (60 W)**, and **~20% (40 W, European 230 V)**; note Lamptech states initial **American** coiled-coil lamps were offered in **50, 60, and 100 W** (verify U.S. 120 V catalog before including 40 W). | **APPROXIMATE** (Lamptech; Bright 1949) |
| **1941** | **W. Geiss** publishes *"Improvements in the Efficiency of Electric Incandescent Lamps"* in *Philips Technical Review* Vol. 6, pp. 334–342, analyzing thermal/gas-loss gains of coiled-coil filaments. | **DOCUMENTED** (*Philips Technical Review*, 1941, Vol. 6, pp. 334–342) |

### 3.2 Complete Step-by-Step 1936 Manufacturing Sequence

Unlike Light Explorer’s current simplified 1936 sequence (which jumps straight from winding pass 1 → winding pass 2 → manual stem → manual mount → manual exhaust/fill), an actual 1936 commercial coiled-coil lamp was manufactured across six tightly coupled stages:

1. **Non-Sag Tungsten Wire Preparation:**
   - Potassium–silicon–aluminum doped tungsten powder was pressed into bars, pre-sintered and sintered in hydrogen, hot-swaged into rod, and drawn through heated **diamond dies** down to fine filament wire. (**DOCUMENTED** via Pacz US 1,410,499 & Coolidge US 1,082,933).
2. **Double-Helix Winding on Molybdenum Mandrels:**
   - **Primary pass:** Fine tungsten wire wound tightly around a fine **molybdenum mandrel wire** (chosen to withstand ~1,500–1,650 °C heat-setting without melting or fusing to tungsten).
   - **Secondary pass:** The primary coil *with its molybdenum mandrel still inside* was wound around a **larger secondary molybdenum mandrel**, forming the double helix ("coil of a coil").
3. **Continuous Furnace Heat-Setting & Acid Mandrel Dissolution (`US 2,034,540`, `US 2,067,746`):**
   - **Heat-setting (`APPROXIMATE`):** Commercial lines applied controlled thermal stabilization; in Smithells’ `US 2,034,540` example, the double coil on its mandrels was drawn continuously through a **1,500–1,600 °C hydrogen (reducing) furnace** with a dwell time **under one minute** to relieve winding stresses without complete brittle recrystallization (while Sylvania’s `US 2,067,746` used differential heating across primary molybdenum and secondary steel/non-refractory mandrels).
   - **Chemical etching:** Cut filament coils were immersed in an **acid bath (typically mixed nitric and sulfuric acids)** that selectively dissolved the molybdenum mandrel while leaving the tungsten double helix intact, then washed and dried. *(Current game skips both heat-setting and acid dissolution.)*
4. **Automated Glass Blank Blowing & Pipkin Inside Frosting (1925; `US 1,687,510`):**
   - Pear/A-line glass envelopes (e.g., A-19 / A-21) came from high-speed **Corning ribbon machines** (or Westlake machines) at dedicated glassworks like New Pitney Glass Works.
   - Envelopes were **inside-frosted** via a two-stage fluoride/hydrofluoric acid etch and smoothing wash, producing diffused glare control with ~1–2% light loss and full shell strength. *(Current game uses clear glass and omits frosting.)*
5. **Stem Press (`US 1,423,956`, `US 1,140,136`) & `Automount` Assembly:**
   - **Stem machine:** Loaded a **glass flare tube**, a **central exhaust tube** (for tipless construction), and two **Dumet composite lead-in wires** (copper-clad nickel–iron); gas fires softened and **pinch-pressed** an airtight seal around the Dumet leads while keeping the central exhaust bore open.
   - **Automount machine + Getter:** Inserted molybdenum support hooks into the glass arbor button, clamped/welded the compact coiled-coil filament onto the leads and supports (`C-7A` / `CC-6` / `CC-8` style), and coated/sprayed the filament or leads with a **red-phosphorus / cryolite getter** to scavenge trace oxygen and moisture on first lighting.
6. **Rotary `Sealex` (Seal + Exhaust + Argon-Rich Fill + Tipless Seal-Off), Basing, Aging & Photometry:**
   - **Sealex turret:** Indexed the mount inside the inverted frosted bulb; flames fused the bulb neck to the stem flare (dropping off the cullet skirt); vacuum ports evacuated the bulb while **baking** out adsorbed water vapor; the cooled bulb was flushed and filled with a purified **argon-rich inert gas mixture** (typically **~85–95% argon + 5–15% nitrogen** to minimize conduction loss while suppressing internal arcing); and cross-fires **tipped off** the central exhaust tube inside the neck.
   - **Basing turret:** Threaded leads through an **Edison brass screw base** lined with **phenolic basing cement**, cured the cement in a baking turret, and trimmed/soldered leads to the center eyelet and shell.
   - **Aging & Photometry:** Stepped voltage flashed the getter and stabilized the tungsten; photoelectric/integrating-sphere stations checked lumens, watts, and alignment before cartoning.

---

## 4. Historical Research: Real 1930s Building Placement & Factory Layout

Three detached `12 m × 12 m` brick cottages in a single horizontal row does **not** reflect how 1930s lamp engineering or mass production was physically organized. Historical records show two real patterns:

### 4.1 U.S. Pattern: Distributed Functional Works + Academic-Style R&D Campus (GE Greater Cleveland Ecosystem)

| Site | Dates & Location | Placement & Layout | Evidence Class | What It Means for Light Explorer |
| --- | --- | --- | --- | --- |
| **Nela Park** (*Lamp Dept. HQ, R&D, Facilities & Lighting Institute*) | Est. **1911**; main quad buildings **1913–1924**; Lighting Institute converted **1933** (rebuilt 1946); East Cleveland, OH (**NRHP #75001365**) | **Georgian Revival quadrangle** (Wallis & Goodwillie / The Austin Company): **Engineering** (north), **Advertising** (east), **Lamp Development Laboratory** (south), **Institute** (west, converted from an earlier cafeteria/school structure with 72-ft bell tower & circular reflecting pool), linked by **underground utility tunnels**. Pilot/tooling production also happened here (e.g., Mitchell & White’s c. 1915–1919 tipless lamp work). | **DOCUMENTED** (NRHP #75001365; GE history; `US 1,423,956`) | R&D, photometry, and pilot facilities lived in a landscaped quadrangle, *not* beside heavy ribbon furnaces. Keep Nela Park’s architecture distinct from bulk glass/wire bays. |
| **Pitney Glass Works / "New Pitney"** (*Glass Bulb & Tube Supply*) | Est. **1919**; New Pitney opened **1932**, first ribbon machine installed **1933**; **1133 E. 152nd St.**, Cleveland | Part of GE’s **1133 E. 152nd St.** complex (alongside bulb, weld, and equipment divisions) sited along **trunk railroad sidings** for bulk silica sand, soda ash, limestone, cullet, and coal. Furnace-to-ribbon-machine bays fed annealing lehrs, acid inside-frosting, and shipping docks. | **DOCUMENTED / APPROXIMATE** (Corning Museum of Glass, William S. Kahlson Papers; Lamptech directory) | Glassworks are hot, heavy-rail buildings separated from clean mount/assembly rooms. |
| **Cleveland Wire Works (GE)** (*Tungsten & Molybdenum Wire/Coils*) | **Chardon Rd. / Tungsten Rd., Euclid, OH** (c. 1930–1931 onward; exact 1936 street footprint unverified here) | Separate GE metallurgical & chemical plant producing drawn tungsten wire, molybdenum wire/mandrels, and thoriated/pressed parts, with H₂ sintering/heat-treating and ventilated acid-etching areas. *(Do not confuse with the unrelated 1913 W.S. Tyler wire-cloth plant on Superior Ave.)* | **APPROXIMATE** (GE decommissioning / local industrial records; exact 1936 floor plan **GAP**) | Wire drawing, H₂ furnaces, and acid etching require specialized exhaust/drainage and safety separation from glass sealing. |
| **Lamp Assembly Works** (*e.g., Euclid Lamp Works at **1814 E. 45th St.**, Cleveland; Cleveland Lamp Works*) | **1880** Brush site → Euclid Lamp Plant through 20th c. *(Exclude Harrison, NJ: Edison Lamp Works left Harrison by 1929 / sold to RCA 1930)* | Representative 1930s assembly flow places receiving docks + exterior gas manifolds feeding Stem & Automount aisles → **Rotary Sealex** turrets → Basing ovens → Aging racks → Photometry & Cartoning, supported by maintenance/power bays. *(No primary 1936 Euclid Lamp Works interior blueprint inspected.)* | **INTERPRETIVE** (plant existence/address **DOCUMENTED**; internal floor flow **APPROXIMATE / INTERPRETIVE**) | In a composite simulation, 1936 bulb assembly is a wide multi-bay hall housing Stem, Automount, Sealex, and Basing in sequence—not a `12 m` shack. |

### 4.2 European Pattern: Integrated Multi-Story Urban Complexes (`Osram-Höfe` & `Philips`)

- **Osram-Höfe (Berlin-Wedding, Oudenarder Straße / Seestraße):** Multi-story brick/steel **enclosed courtyard blocks (*Höfe*)** grouping administrative/test wings around courtyards while isolating heavy wire-drawing (*Drahtmühle*), glassworking, and chemical rooms from stacked mount/Sealex/basing assembly floors.
- **Philips (Emmasingel & Strijp, Eindhoven):** Multi-story daylight factory blocks (1909–1911 *Lichttoren*, 1916 *Glasfabriek*) paired with the separate **NatLab** research campus (1923, Strijp-S) and dedicated rail sidings/gasworks.

### 4.3 Recommended Composite 1936 Campus Layout (Honest Reconstruction)

Because no single open-access blueprint covers all stages under one small walkable yard (GE split them across Nela Park, Pitney, Wire Works, and Euclid/Cleveland Lamp Works), Light Explorer should replace the 1879 3-building row with a **Composite 1936 Lamp Engineering Works** modeled in a realistic **industrial U-flow / courtyard campus** and explicitly tagged `INTERPRETIVE / COMPOSITE` in **Campus Records**:

1. **Rail Siding & Gas/Utility Apron (North/Rear Logistics Spine):**
   - Freight siding delivering frosted bulb crates, wire reels, brass bases, and an **outdoor Argon–Nitrogen Cylinder & Manifold House** + **Powerhouse/Boiler Chimney** feeding piped gas, compressed air, hydrogen, and vacuum lines into the wings.
2. **Building 1 — Wire, Coiling & Acid-Etch Wing (`shop`, East Wing):**
   - Houses Pacz non-sag wire stock, primary & secondary molybdenum-mandrel winding benches, the **1,500–1,600 °C Hydrogen Annealing Furnace** (`US 2,034,540`), and the ventilated **Acid Mandrel-Dissolution & Wash Hood** (isolated with floor drains and fume stack).
3. **Building 2 — Glass, Frosting & Stem Wing (`glass`, West/Logistics Wing):**
   - Connects directly to the rail dock: Pipkin two-stage **Inside-Frosting Bay** (`US 1,687,510`), flare/exhaust tubing racks, and **Stem Press Machine** (`US 1,423,956` + Dumet leads `US 1,140,136`).
4. **Building 3 — Main Sealex & Assembly Hall (`assembly`, Wide Central Monitor-Roof Daylight Hall):**
   - Replaces the tiny middle shed with a **2×-wider steel-sash clerestory factory bay** bridging `glass` and `shop`, housing **Automount + Red-Phosphorus Getter**, **Rotary Sealex Turret** (seal → heated exhaust → argon-rich fill → tipless tip-off), and **Basing & Cement-Curing Turret**.
5. **Building 4 — Photometry, Aging & 1930s Archive Hall (`lab`, South/Front Brick Wing):**
   - Styled with subtle Nela Park / 1930s institutional brick detailing (separated from furnace vibration/acid fumes across a clean central courtyard), housing **Stepped-Voltage Aging Racks**, **Integrating-Sphere & Coil-Comparison Photometry Bench**, and the **1934–1937 Historical Archive Corner** (explaining GE Nela Park vs. Pitney/Wire Works vs. Osram/Philips).

---

## 5. Citation & Historical Errors Found in Current Repo Files

Auditing [src/data/sources.ts](file:///home/ali-gohar/light-explorer/src/data/sources.ts#L403-L429) against primary patent and journal records revealed **three concrete citation defects** that must be fixed alongside the 1936 upgrade:

| Current Entry in `src/data/sources.ts` | Finding | Required Fix |
| --- | --- | --- |
| `patent-us2049338a` (`L410-L415`): *"Carl Trope · Electric incandescent lamp (1936)"* | `site:patents.google.com` and inventor searches for `"Carl Trope"` returned **no matching patent record**. | **Remove and replace** with verified primary patents: `US 1,410,499` (Pacz non-sag tungsten), `US 1,140,136` (Eldred Dumet wire), `US 1,423,956` (Mitchell & White tipless bulb), `US 1,687,510` (Pipkin inside frost), and `US 2,067,746` (Zabel / Hygrade Sylvania coiled-coil). |
| `patent-us2145105a` (`L417-L422`): *"Electric incandescent lamp and similar device (filed 1937)"* (also `artifact` in [campus-scenarios.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/campus-scenarios.ts#L215)) | `site:patents.google.com` returned **no matching patent record** for `US2145105` / `2145105`. | **Remove and replace** `artifact` with `https://patents.google.com/patent/US2034540A/en` (Smithells) or `https://patents.google.com/patent/US2067746A/en` (Zabel). |
| `philips-1941-efficacy` (`L424-L429`): *"W. Elenbaas · The efficiency of incandescent lamps (1941)"* | *Philips Technical Review* Vol. 6 (1941), pp. 334–342 (`PTechReview-06-1941-334.pdf`) is actually **"Improvements in the Efficiency of Electric Incandescent Lamps"** by **W. Geiss** (Elenbaas was known for discharge-arc physics). | **Correct author and title** to **W. Geiss** · *"Improvements in the Efficiency of Electric Incandescent Lamps (1941)"*, *Philips Technical Review*, Vol. 6, pp. 334–342. |

---

## 6. Implementation Plan (Upgrading 1936 to Match Dedicated Era Standards)

Follow the same architectural decoupling used by [menlo/](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/menlo), [hid/](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/hid), [cfl/](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/cfl), and [led/](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/led) so `incandescent-era` no longer shares `campus-layout.ts` or `LangmuirLaboratory.tsx`.

### Scope Decision Gate (Do Phase 1 First)
Because GE distributed wire drawing, glass blowing, lamp assembly, and R&D across separate Cleveland/Euclid sites (rather than one 4-building yard), **Phase 1 (fixing citations, chronology, and data)** is low-risk, strictly faithful to primary records, and should be completed **first**. Only proceed to **Phases 2–4** if the team decides the gameplay value of a labeled `INTERPRETIVE / COMPOSITE` 4-wing campus justifies replacing the 3-building row.

### Phase 1 — Primary Sources, Evidence Ledger & Data Model (Recommended First)
1. **Fix & expand [src/data/sources.ts](file:///home/ali-gohar/light-explorer/src/data/sources.ts#L403-L429):**
   - Correct `philips-1941-efficacy` (W. Geiss).
   - Remove the unverified `patent-us2049338a` and `patent-us2145105a` entries.
   - Add verified primary entries: `patent-us1410499a` (Pacz), `patent-us1140136a` (Eldred Dumet), `patent-us1423956a` (Mitchell & White tipless), `patent-us1687510a` (Pipkin inside frost), `patent-us2067746a` (Zabel / Hygrade Sylvania coiled-coil), `nela-park-nrhp` (already present at L531 — reuse!), `corning-ribbon-asme` / `cmog-pitney-glass`, and `lamptech-coiled-coil`.
2. **Expand [src/data/incandescent-era.ts](file:///home/ali-gohar/light-explorer/src/data/incandescent-era.ts) & [src/data/eras.ts](file:///home/ali-gohar/light-explorer/src/data/eras.ts#L59-L72):**
   - Replace `LANGMUIR_COMPONENTS` reuse with dedicated **`INCANDESCENT_COMPONENTS`** covering the real 1936 parts:
     - `inc-base` (Edison brass screw base + phenolic cement collar)
     - `inc-tipless-stem` (flared pinch stem with internal central exhaust stub — no top tip!)
     - `inc-dumet-leads` (copper-clad nickel–iron Dumet seal wires + inner leads)
     - `inc-supports` (molybdenum anchor wires + central glass cane button)
     - `inc-coiled-coil` (double-helical non-sag tungsten filament, `C-7A` / `CC-6` geometry)
     - `inc-frost-envelope` (pear-shaped `A-19` envelope with toggleable Pipkin inside-frosting layer)
     - `inc-gas-fill` (argon-rich mixture ~85–95% Ar / ~5–15% N₂ + red-phosphorus getter trace)
   - Add **`INCANDESCENT_TIMELINE`** (1915 Dumet → 1922 Pacz & Tipless → 1925 [patent 1928] Pipkin Frost → 1926/1933 Ribbon Machine → 1934 Sylvania & UK Smithells priority → 1936 Smithells US 2,034,540 → 1936–1937 GE Mazda rollout → 1941 Geiss review) and **`INCANDESCENT_RECORDS`** (per-claim `DOCUMENTED` / `APPROXIMATE` / `INTERPRETIVE` ledger).
   - Update `sourceRefs` in [src/data/eras.ts](file:///home/ali-gohar/light-explorer/src/data/eras.ts#L71) and check Gateway card summary length against `line-clamp-2`.

### Phase 2 — Dedicated 1936 Campus Architecture & Layout
1. **Create `src/components/light-explorer/scene/incandescent/`:**
   - `incandescent-layout.ts`: Replace the 3-building row with the 4-zone industrial U-flow / courtyard campus (`shop` Wire & Acid Wing, `glass` Frosting & Stem Wing, `assembly` Wide Clerestory Sealex & Basing Hall, `lab` Photometry, Aging & Archive Hall) + rear rail siding + outdoor Argon/Nitrogen manifold house + powerhouse stack.
   - `IncandescentCampus.tsx` & `IncandescentHud.tsx`: Custom 3D exteriors (1930s steel-sash monitor roof on the assembly hall, fume stack/hoods on the wire/acid wing, rail siding & gas manifold house, institutional brick on the photometry/archive hall) and matching top-right `CampusMap` SVG showing all 4 wings, rail spur, and manifold house.
   - `IncandescentRecords` modal (matching `SchenectadyLedger` / `CflRecords` / `HidRecords`): explicitly distinguishes real multi-plant Cleveland/European history from the interpretive single-yard composite.
2. **Route `'incandescent-era'` out of [EdisonFactory.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/EdisonFactory.tsx) / [campus-scenarios.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/campus-scenarios.ts#L190-L216):**
   - Check [ExplorerGate.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/ExplorerGate.tsx) and [LightExplorerApp.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/LightExplorerApp.tsx) to mount `IncandescentCampus` directly for `'incandescent-era'` (matching `HidCampus` / `CflCampus` / `LedCampus`), eliminating the jarring swap into the bare 1913 `Room.tsx`.

### Phase 3 — Authentic 1936 Bulb 3D Model, Guided Manufacturing & Photometry Bench
1. **Build `IncandescentBulb.tsx` (replacing `GasLamp` reuse):**
   - Model an authentic **1936 A-19 tipless inside-frosted bulb**: smooth rounded crown (remove `LmGlassTip`), toggleable frosted shader/opacity in `Assembly` vs `Cutaway`/`X-Ray`, flared tipless pinch stem with internal sealed exhaust stub, copper-sheathed **Dumet lead-ins**, compact **coiled-coil filament** (`coiledCoilPath` in [coiled-coil.ts](file:///home/ali-gohar/light-explorer/src/lib/coiled-coil.ts), keeping its explicit documentation comment or calibrating relative outer/inner turn proportions), and brass Edison screw base with phenolic cement ring.
   - Make every part clickable in 3D + add `Html` part pins + focus zoom, fixing the broken promise in [Dialogs.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/ui/Dialogs.tsx#L525) (*"click a part to inspect it"*).
2. **Upgrade the Guided Manufacturing Shift (`incandescent-scenarios.ts`):**
   - Expand the guided job across all 4 buildings so every major 1936 milestone is playable (compressed for play, labeled as simplified reconstruction):
     1. **Coil Shop (`shop`):** Wind primary tungsten on molybdenum mandrel → wind secondary coil on wider molybdenum mandrel → run continuous **1,500–1,600 °C H₂ furnace** (`US 2,034,540`) → dissolve molybdenum mandrels in **nitric/sulfuric acid bath**.
     2. **Glass & Stem Wing (`glass`):** Inspect ribbon-blown blank & apply **two-stage Pipkin inside frost** (`US 1,687,510`) → **Stem Press** (flare + central exhaust tube + Dumet leads `US 1,140,136` / `US 1,423,956`).
     3. **Assembly & Sealex Hall (`assembly`):** **Automount** coiled-coil onto stem + apply **red-phosphorus getter** → **Sealex Turret** (neck seal → heated vacuum exhaust → **argon-rich Ar/N₂ fill** → tipless tip-off) → **Basing Turret** (phenolic cement cure + brass screw cap solder).
     4. **Photometry & Aging Hall (`lab`):** **Aging/Flash rack** (activate getter & stabilize coil) → **Integrating-Sphere Photometry** test.
3. **Upgrade [IncandescentBench.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/ui/IncandescentBench.tsx) & `TourCard`:**
   - Add per-part inspector details, inside-frost toggle, and side-by-side **Single-Coil (1918–1933 Argon) vs. Coiled-Coil (1936 Argon–N₂)** comparison at **50 W / 60 W / 100 W** nominal presets (verify U.S. 120 V 1936–1937 GE Mazda catalog ratings before adding any 40 W U.S. coiled-coil preset, clearly labeling the bench as an educational model).
   - Keep `photometry-1936`, `shift-1936`, and `tour-1936` achievements ([achievements.ts](file:///home/ali-gohar/light-explorer/src/lib/achievements.ts)) wired to the new stations.

### Phase 4 — SEO, Tests & Verification
1. **Tests:** Add `incandescent-layout.test.ts` and `incandescent-scenarios.test.ts` (verifying every walk route, building boundary, and manufacturing order step passes `canWalk` and `routeBetween`), keeping [campus-scenarios.test.ts](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/edison/campus-scenarios.test.ts) green for remaining `edison/` scenarios.
2. **SEO & Docs:** Update [src/data/seo.ts](file:///home/ali-gohar/light-explorer/src/data/seo.ts) and [SemanticLayer.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/seo/SemanticLayer.tsx) with the corrected 1936 coiled-coil records.
3. **Build & Browser Checks:** Run `bun test src`, `bunx tsc --noEmit`, `bun run lint`, `bun run build`, and verify both desktop (`1440×897`) and mobile (`360×780`) layouts with zero HUD/header overlaps.
