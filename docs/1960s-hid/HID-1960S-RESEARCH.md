# 1960s HID Era (Metal Halide & High-Pressure Sodium) — Historical Research & Edison-Campus UI Plan

**Purpose:** Establish a source-checked historical baseline for Light Explorer’s **1960s High-Intensity Discharge (HID) Era** and outline a walkable campus/UI plan modeled on the **1879 Menlo Park Campus UI** ([MenloParkCampus.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/menlo/MenloParkCampus.tsx)). The **1976 CFL** reference below means an experimental spiral design; Philips’ SL-18 became commercially available in 1980 ([U.S. Department of Energy](https://www.energy.gov/articles/history-light-bulb), [Smithsonian](https://www.americanhistory.si.edu/lighting/bios/vrenkn.htm)).

Every architectural, technical, and chronological claim below is tagged by evidence class so gameplay never presents an inferred layout, later catalog update, or simulated value as a measured 1960s fact.

---

## 1. Evidence Rules (Matching the 1879 Menlo Park & 1913 Langmuir Standard)

Track evidence **per claim** (existence, function, date, dimensions, relative position, exact coordinates, specifications):
- **DOCUMENTED** — established directly by dated primary records (granted U.S. patents, filing/priority dates, NRHP nominations, period GE product announcements, or museum/archive specimen records).
- **APPROXIMATE** — supported by near-period photography, retrospective technical histories, or district-level campus descriptions without exact room blueprints or bench measurements.
- **INTERPRETIVE / MISSING / GAP** — not established in reviewed open records (e.g., exact Niskayuna or Nela Park room layouts, proprietary 1962/1965 fill-gas doses, or gameplay-adapted walking routes and simulation curves). Must be clearly labeled in the in-app **Campus Records** (`menlo-evidence.ts` pattern).

---

## 2. Recommended Timeline Entry & Scope (1959 → 1962/1965 → 1976)

Light Explorer’s [src/data/eras.ts](file:///home/ali-gohar/light-explorer/src/data/eras.ts#L86-L114) currently jumps from **1959** (*GE Quartzline Tungsten-Halogen Lamp*) to **2000s+** (*LED*, `roadmap`). A 1960s HID entry fills the historical gap. Treat **1976** as a CFL design milestone, not a broad commercial launch: GE’s spiral design was shelved, while Philips’ SL-18 reached the market in **1980** ([DOE](https://www.energy.gov/articles/history-light-bulb), [Smithsonian](https://www.americanhistory.si.edu/lighting/bios/vrenkn.htm)).

- **Recommended Era Slot:** `hid-era`, Period **`1960s`**, anchored at **1962** for GE’s Multi-Vapor announcement. The year is an announcement milestone, not the start of all HID technology. GE announced its Lucalox HPS lamp in December 1962, but it first appeared in a product catalog in 1965; Sylvania announced a Lumalux HPS lamp in 1964 ([Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)).
  - Show the period as a **1962–1965 development and market-entry window**:
    1. **Metal halide:** GE announced Multi-Vapor in 1962; metal-halide lamps were demonstrated at the 1964 New York World’s Fair. Sylvania announced Metal-Arc in 1964 ([Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)).
    2. **High-pressure sodium:** GE’s Lucalox announcement/prototype dates to 1962; its 400 W lamp entered GE’s product catalog in 1965. Avoid calling it the first commercial HPS lamp without specifying GE’s product line and the meaning of “commercial.”
- **Earlier discharge lamps:** Low-pressure sodium was demonstrated in installations in 1932, and mercury-vapor lamps predate this period. They are comparison technologies, not 1960s inventions ([Louden & Schmidt, 1965](https://www.brikbase.org/sites/default/files/ies_049.pdf), [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)).

---

## 3. Two-Site Geography & Architectural Evidence (Niskayuna vs. Nela Park)

The record points to two related GE sites, not one shared campus. GE’s research laboratory in Schenectady (located in Niskayuna by the mid-1950s) developed the alumina material and carried out Reiling’s early metal-halide research; Nela Park’s lamp organization developed the lamp products. Reiling’s metal-halide project moved from Schenectady to Nela Park in 1961. Depicting both as one physical lawn would be an interpretation ([National Academies, Coble memorial](https://www.nationalacademies.org/read/12884/chapter/5), [Smithsonian Reiling biography](https://americanhistory.si.edu/lighting/bios/reiling.htm), [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)).

| Site | Dates & Status | Architectural & Historical Evidence | How to Treat in the Campus |
| --- | --- | --- | --- |
| **GE Research Laboratory — Niskayuna, NY** (*the GE Schenectady Research Laboratory*) | The research lab moved to Niskayuna in the mid-1950s; a National Academies memorial dates the move of Burke’s ceramics group to **1954**. | Joseph Burke began alumina sintering work in 1954; Robert Coble joined the GE research team in 1955 and developed high-transmission magnesia-doped alumina. GE’s lamp work later drew on this material. Research groups included ceramics and physics, but the sources do not establish exact room locations or a specific “Lucalox wing” ([National Academies](https://www.nationalacademies.org/read/12884/chapter/5), [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)). | Use a separate, explicitly **interpretive** research annex or exhibit station. Do not present its interior plan or adjacency to Nela Park as documented. |
| **Nela Park — East Cleveland, OH** (*1901 Noble Road in the 1975 NRHP nomination; current campus listings also use 1975 Noble Road*) | Established in **1911**; original quadrangle buildings date **1913–1921**. The NRHP nomination was entered in 1975. | The National Register nomination describes a roughly **90-acre** Georgian Revival campus and names the quadrangle buildings by position: **Engineering** north, **Advertising** east, **Lamp Laboratory** south, **Institute** west. It also records later facilities including **Large Lamp Engineering (1955)** and **Lamp Development (1958)**. The nomination does not give the quadrangle’s dimensions or historical room layouts ([NPS nomination](https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=), [Case Western Reserve](https://case.edu/ech/articles/n/nela-park)). | Use the documented building names and relative positions for the campus shell. Treat current OSM footprint measurements, building-number matches, room partitions, and game routes as **approximate or interpretive**, not as a surveyed 1960s plan. |

### Anachronism Guardrails for the 1960s Campus
1. **Do not reuse the 1879/1904/1913 wooden or early-brick 3-shed row** for Nela Park’s Neo-Georgian quadrangle or Niskayuna’s mid-century ceramics lab.
2. **Do not depict 1976 spiral CFLs or 1990s blue/white LEDs** inside the 1960s workshops (keep those strictly on future timeline cards or out of the scene).
3. **Do not place Niskayuna and Nela Park on the same physical lawn** without labeling the research annex as a thematic, off-site pairing.

---

## 4. Invention Chronology & Primary Patents (1912–1968)

The dates below distinguish patent filings, public announcements, catalog appearance, and redesigns. Those are different milestones; a patent date alone does not establish a product launch.

| Date | Event / Artifact | Evidence Class & Source |
| --- | --- | --- |
| **1912** *(Pre-history)* | **Charles Proteus Steinmetz** patents a mercury lamp using halide salts to alter color. The arc wandered over the liquid mercury electrode, producing inconsistent color; this was not a practical commercial lamp. | **DOCUMENTED** by the patent and Smithsonian’s discussion of the patent ([Smithsonian](https://americanhistory.si.edu/lighting/history/patents/stein1.htm)). |
| **1954–1958** | **Joseph Burke and Robert L. Coble** develop translucent polycrystalline alumina at GE Research. Coble joined the team in 1955, added magnesia, and achieved high visible-light transmission; the patent later identifies a June 23, 1958 parent application. | **DOCUMENTED** by GE’s patent and Smithsonian’s chronology ([US 3,026,210](https://patents.google.com/patent/US3026210A/en), [Smithsonian](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm)). |
| **1959** | **Kurt Schmidt** files an early metal-vapor-lamp patent; GE also files patents on Schmidt, Louden, and Homonnay’s work using polycrystalline alumina. This is development history, not proof of an HPS product launch. | **DOCUMENTED** by [US 2,971,110](https://patents.google.com/patent/US2971110A/en) and Smithsonian’s timeline. |
| **1959–June 1960** | **Gilbert H. Reiling** works on improving mercury-lamp color at GE’s Schenectady Research Lab. By June 1960, his sodium-iodide/thallium-iodide lamps reportedly produced roughly twice the luminous output of a standard 400 W mercury lamp with a whiter appearance. | **DOCUMENTED** in the Smithsonian’s [Reiling biography](https://americanhistory.si.edu/lighting/bios/reiling.htm). |
| **Jan. 23, 1961** | **US Patent 3,234,421** filed by Reiling for a metallic-halide discharge lamp. | **DOCUMENTED** patent filing; the patent was granted Feb. 8, 1966 ([patent](https://patents.google.com/patent/US3234421A/en)). |
| **1961** | Reiling and the metal-halide project move from Schenectady to Nela Park. | **DOCUMENTED** in the [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm). |
| **Feb. 1962** | GE publicly announces the **Multi-Vapor** metal-halide lamp. | **DOCUMENTED** in the [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm). |
| **Mar. 20, 1962** | **US Patent 3,026,210** granted for Coble’s transparent/translucent alumina process. The issued application is a continuation-in-part of the June 1958 filing and was itself filed Jan. 3, 1961. | **DOCUMENTED** by the [patent record](https://patents.google.com/patent/US3026210A/en). |
| **Dec. 1962** | GE announces the **Lucalox** high-pressure sodium lamp. Smithsonian distinguishes this announcement from the lamp’s later sale/catalog appearance. | **DOCUMENTED** in the [Smithsonian history and timeline](https://americanhistory.si.edu/lighting/20thcent/invent20.htm). |
| **1963** | **US Patent 3,248,590** filed by Schmidt for a high-pressure sodium vapor lamp. A related Louden/Pinter ceramic construction patent was filed Dec. 27, 1962. | **DOCUMENTED** by [US 3,248,590](https://patents.google.com/patent/US3248590A/en) and [US 3,243,635](https://patents.google.com/patent/US3243635A/en). |
| **1964** | GE Multi-Vapor lamps are demonstrated at the New York World’s Fair. Sylvania announces **Metal-Arc** metal-halide and **Lumalux** high-pressure sodium lamps. | **DOCUMENTED** in the [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm). |
| **1965** | GE’s 400 W **Lucalox** appears in a product catalog. The period IES paper reports more than 100 lm/W at the intended operating point and a 3,000–6,000 hour median-life range; later GE material quotes about 105 lm/W and 42,000 initial lumens. Do not attribute every later catalog figure to the first cataloged revision. | **DOCUMENTED** by the [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm), the [1965 Louden–Schmidt IES paper](https://www.brikbase.org/sites/default/files/ies_049.pdf), and later GE product literature ([GE 1980 history](https://www.lamptech.co.uk/Documents/Companies/GE%20-%20The%20General%20Electric%20Story%20V4%20-%201980%20US.pdf)). |
| **Feb. 8, 1966** | **US Patent 3,234,421** granted to Reiling. | **DOCUMENTED** by the [patent record](https://patents.google.com/patent/US3234421A/en). |
| **Apr. 26, 1966** | **US Patent 3,248,590** granted to Schmidt. | **DOCUMENTED** by the [patent record](https://patents.google.com/patent/US3248590A/en). |
| **1967–1968 (date/source conflict)** | Lucalox seal/reservoir revisions improve service life. A 1965 IES paper already describes a temperature-controlled amalgam reservoir in the exhaust appendage; a surviving c.1965 prototype described by Lamptech instead has amalgam inside the arc tube. Smithsonian’s narrative dates redesign to 1967, its timeline to 1968, and Lamptech also gives 1967. The exact design sequence and date remain **APPROXIMATE** pending a dated specimen or catalog. | **APPROXIMATE / CONFLICTING** evidence: [1965 IES paper](https://www.brikbase.org/sites/default/files/ies_049.pdf), [Smithsonian history](https://americanhistory.si.edu/lighting/20thcent/invent20.htm), [Smithsonian timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm), and [Lamptech prototype record](https://www.lamptech.co.uk/Spec%20Sheets/D%20SHP%20GE%20LU500.htm). |

## 5. How the Two 1960s HID Lamp Types Work

Both lamp types make light with an electric arc in a compact inner tube and need a ballast to limit current. Starting details vary by design. Reiling’s metal-halide patent describes a starter electrode; the 1965 400 W HPS paper specifies xenon starting gas, an 1,800 V peak starting requirement, and an auxiliary circuit delivering up to 2,500 V. Treat warm-up, color shift, and restrike graphics as **SIMULATED**, not measured behavior for a particular specimen ([Reiling patent](https://patents.google.com/patent/US3234421A/en), [Louden & Schmidt, 1965](https://www.brikbase.org/sites/default/files/ies_049.pdf)).

### A. Metal Halide (GE Multi-Vapor, announced 1962)

- **Arc tube and fill:** Reiling’s patent describes a sealed light-transmitting arc tube with mercury, sodium iodide, thallous iodide, and a noble starting gas; additional metal iodides could improve color rendition. The patent reports near-white output and up to about 100 lumens per **arc-watt** in example lamps. This is not a guaranteed finished-lamp efficacy for every Multi-Vapor model.
- **Color:** The historical goal was a whiter, better-rendered light than conventional mercury vapor. Avoid calling the early product “daylight-balanced” without a catalog or specimen for a specific lamp.
- **Outer envelope:** The Smithsonian notes that Reiling’s 1962 announcement photograph shows an arc tube without the outer glass envelope; a production lamp’s outer glass also served to block ultraviolet radiation. Use a model-specific catalog/specimen for exact bulb shape, seal, base, and jacket fill ([Smithsonian](https://americanhistory.si.edu/lighting/bios/reiling.htm)).

### B. High-Pressure Sodium (GE Lucalox, cataloged 1965)

- **Arc tube:** Lucalox is translucent polycrystalline alumina. Coble’s patent describes magnesia-assisted sintering; the 1965 IES paper reports visible transmission above 90% and a 400 W arc-tube wall temperature near **1,280 °C**. It resists hot sodium vapor that rapidly darkens quartz ([Coble patent](https://patents.google.com/patent/US3026210A/en), [IES paper](https://www.brikbase.org/sites/default/files/ies_049.pdf)).
- **Seals:** The ceramic tube uses metal end caps and a sealing layer; GE selected niobium for its close thermal-expansion match to alumina. Patent 3,243,635 documents a niobium-cap ceramic construction. Exact seal geometry changed between revisions ([Smithsonian](https://americanhistory.si.edu/lighting/20thcent/invent20.htm), [patent](https://patents.google.com/patent/US3243635A/en)).
- **Fill and color:** The period 400 W design used sodium-mercury amalgam and xenon starting gas. Higher sodium pressure broadens and self-reverses the sodium D-lines, shifting the light from yellow toward **golden white**; the period paper reports efficacy above 100 lm/W and a 3,000–6,000 hour median-life range. Do not call the spectrum a smooth continuum ([IES paper](https://www.brikbase.org/sites/default/files/ies_049.pdf)).
- **Outer envelope and starting:** The 1965 paper describes an evacuated outer glass jacket and a high-voltage auxiliary starting circuit. Base, bulb dimensions, reservoir location, and performance figures should be tied to a dated lamp revision rather than generalized across later Lucalox catalogs.

### Evidence Boundaries for a 3D Component Inspector

| Component | Safe historical statement | Evidence boundary |
| --- | --- | --- |
| **Outer jacket** | Production metal-halide lamps used outer glass to block ultraviolet; the 1965 HPS paper describes an evacuated jacket to reduce heat loss. | Do not assume both types used the same jacket fill or shape. |
| **Arc tube** | Early GE metal-halide lamps used quartz; Lucalox HPS used translucent polycrystalline alumina. | **DOCUMENTED** by Reiling’s patent, Coble’s patent, and the 1965 IES paper. |
| **Seals** | Quartz and ceramic lamps used different feedthrough/seal constructions; Lucalox prototypes used metal caps and frit/sealing layers. | Exact material geometry is revision-specific; avoid a single universal 1965 drawing. |
| **Fill** | Reiling lists mercury and metal iodides; the 1965 HPS paper describes sodium-mercury amalgam and xenon. | Exact quantities and simulated plasma temperatures are not established for every commercial lamp. |
| **Reservoir** | Sources disagree on whether the first commercial revision had amalgam inside the arc tube or in a controlled appendage. | Label any comparison by its dated source/specimen; do not assert one definitive 1967 transition. |
| **Ballast and starter** | Both need current-limiting gear; the cited 400 W HPS design used a high-voltage auxiliary starting circuit. | Starting circuit details vary by lamp and ballast; make UI controls **SIMULATED**. |

## 6. Edison Campus UI Architecture Plan (Following `MenloParkCampus.tsx`)

Per project direction, the 1960s HID era will **not** use the legacy `CampusGame` + Free Lab scene-swap UI (`EdisonFactory.tsx`). Instead, it will adopt the **Menlo Park unified walkable campus UI** ([MenloParkCampus.tsx](file:///home/ali-gohar/light-explorer/src/components/light-explorer/scene/menlo/MenloParkCampus.tsx)), where walking, guided lamp building, 3D component inspection, interactive physics experiments, tour stops, and source-tagged **Campus Records** all operate inside one continuous campus scene.

### A. Why the Menlo Park UI Pattern Fits HID Perfectly
1. **No Free-Lab Scene Swap:** Visitors walk directly between buildings/bays and click into any workstation camera (`visit(focusId)`), while `CampusHeader`, `CampusJobHud`, `Map`, `Records`, `Timeline`, and `PhotoMode` stay unified.
2. **Claim-Level `menlo-evidence.ts` Pattern:** Every room and station surfaces a `Documented | Approximate | Interpretive` ledger inside the Records/Library modal so Niskayuna ceramic sintering, Nela Park test bays, and simulated ballast/restrike curves are transparently distinguished.
3. **Persistent Running Simulation Across Rooms:** Just as Edison’s lamp power and vacuum pump keep running when walking between rooms, an HID lamp energized at the Photometric Test Bay can visually **warm up** (dim blue/pink starting gas → shifting line emission → full white MH or golden HPS output) while the visitor walks outside into the **Test Yard / Floodlight Pole** to see it illuminate the campus!

### B. Nela Park Campus Plan (Evidence-Bounded)

Use the four original Nela Park quadrangle buildings by their documented names and relative positions. The 1975 National Register nomination places **Engineering** at the north end, **Advertising** at the east end, **Lamp Laboratory** at the south end, and the **Institute** on the west side. It also lists period additions including **Large Lamp Engineering (1955)** and **Lamp Development (1958)**. It does not document 1960s room layouts, exact game-scale dimensions, or a 600-ft quadrangle ([NPS nomination](https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=)).

| # | Documented site | Placement and dated evidence | Proposed UI use |
| --- | --- | --- | --- |
| **1** | **Institute / Lighting Institute** | West side of the quadrangle, facing the circular pool; built 1921, with a 72-ft bell tower. A preservation source gives the pool diameter as 144 ft ([NPS nomination](https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=), [Cleveland Architecture Foundation](https://www.clevelandarchitecturefoundation.org/pdfs/CAFNewsletterNo3.pdf)). | Timeline, tour start, and Campus Records. Interior layout **INTERPRETIVE**. |
| **2** | **Lamp Laboratory** | South end of the quadrangle; the nomination dates it to 1914. Building 322 is identified as the Lamp Laboratory in a later American Ceramic Society article, but that number is a modern cross-reference ([NPS nomination](https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=), [ACerS Bulletin](https://ceramics.org/wp-content/bulletin/2023/pdf/articles/F-Nela%20Park_may23_hi%20-res.pdf)). | Photometry and endurance stations. The room split and exact 1960s use are **INTERPRETIVE**. |
| **3** | **Engineering Building** | North end of the quadrangle; built 1913. The nomination describes two facades. | Assembly tutorial. Any specific HID assembly room is **INTERPRETIVE**. |
| **4** | **Advertising Building** | East end of the quadrangle; built 1913. Do not assign it to a northwest map footprint without new evidence. | Public-debut exhibit and marketing material. Exhibit layout **INTERPRETIVE**. |
| **5** | **GE Research Laboratory, Niskayuna** | Separate from Nela Park. GE research developed the alumina material; exact room and building assignments for the work are not established here. | A fifth, visibly separate research annex is an **INTERPRETIVE** map pairing, not a claim that the sites shared one campus. |
| **Quad** | **Quadrangle and pool** | The nomination documents the quadrangle; the 144-ft pool diameter is reported by the Cleveland Architecture Foundation. | Outdoor demonstration yard. Routes, scale conversion, lighting, and poles are **INTERPRETIVE / SIMULATED**. |

#### Current Map Geometry Is Only a Blockout Aid

The earlier OpenStreetMap trace is current map geometry, not a historical survey. It cannot establish where a named 1960s department operated or which modern footprint corresponds to a numbered building. In particular, the previous assignment of the northwest polygon (OSM way 637360514) to Advertising conflicts with the NRHP nomination’s placement of Advertising at the east end; do not carry that building-to-polygon match forward as fact.

There is also an unresolved pool-size conflict: the previous OSM trace reports about **37.2 m (122 ft)** for way 391866718, while the Cleveland Architecture Foundation reports a **144-ft (43.9 m)** pool diameter. The 1975 nomination gives neither a pool nor quadrangle dimension. Verify what the current map polygon represents before using the figures together; neither is a 1960s measurement. OSM pages: [pool trace](https://www.openstreetmap.org/way/391866718), [campus geometry trace](https://www.openstreetmap.org/way/392870325).

The historic nomination maps show the quadrangle’s main axis as northwest–southeast and give the building names and dates; current room partitions, exact game coordinates, and building-number-to-footprint matches remain **APPROXIMATE / INTERPRETIVE**.

### C. Shared UI & Data Touchpoints (When Implementing)
- **`src/data/eras.ts` & `src/data/types.ts`:** Add `'hid'` to `LightEra['visual']` and insert `hid-era` (`year: 1962` or `1965`, `period: '1960s'`) between `halogen-era` (1959) and `led-era` (2000s+).
- **`src/data/hid-era.ts` & `src/data/sources.ts`:** Register the verified patent, NRHP, Smithsonian, and Lamptech URLs below with `DataFlag` (`'historical' | 'simulated' | 'interpretation'`).
- **`src/components/light-explorer/scene/hid/`:** Follow `menlo/` module split (`HidCampus.tsx`, `hid-layout.ts`, `hid-evidence.ts`, `hid-scenario.ts`, `HidFloor.tsx`, `HidHud.tsx`) reusing `CampusCanvas`, `CampusJobHud`, `useCampusControls`, and `useCampusJob`.

---

## 7. Sources Reviewed

- **Patents and period technical literature**
  - Robert L. Coble, [*Transparent alumina and method of preparation*, U.S. Patent 3,026,210](https://patents.google.com/patent/US3026210A/en) (continuation-in-part of the June 23, 1958 application; filed Jan. 3, 1961; granted Mar. 20, 1962).
  - Kurt Schmidt, [*Metal vapor lamps*, U.S. Patent 2,971,110](https://patents.google.com/patent/US2971110A/en) (filed Aug. 26, 1959; granted Feb. 7, 1961).
  - Gilbert H. Reiling, [*Metallic halide electric discharge lamps*, U.S. Patent 3,234,421](https://patents.google.com/patent/US3234421A/en) (filed Jan. 23, 1961; granted Feb. 8, 1966).
  - Kurt Schmidt, [*High pressure sodium vapor lamp*, U.S. Patent 3,248,590](https://patents.google.com/patent/US3248590A/en) (filed Mar. 1, 1963; granted Apr. 26, 1966); William C. Louden and Richard S. Pinter, [*Ceramic lamp construction*, U.S. Patent 3,243,635](https://patents.google.com/patent/US3243635A/en) (filed Dec. 27, 1962; granted Mar. 29, 1966).
  - W. C. Louden and K. Schmidt, [“High-Pressure Sodium Discharge Arc Lamps,” *Illuminating Engineering*, Dec. 1965](https://www.brikbase.org/sites/default/files/ies_049.pdf) — period construction, starting, spectrum, and life data.
- **Museum, institutional, and historical sources**
  - Smithsonian National Museum of American History, [Gilbert Reiling biography](https://americanhistory.si.edu/lighting/bios/reiling.htm), [Schmidt and Louden biographies](https://americanhistory.si.edu/lighting/bios/kswl.htm), [20th-century lighting timeline](https://www.americanhistory.si.edu/lighting/scripts/s20t.htm), [HPS and metal-halide history](https://americanhistory.si.edu/lighting/20thcent/invent20.htm), and [Steinmetz patent history](https://americanhistory.si.edu/lighting/history/patents/stein1.htm).
  - National Register of Historic Places, [1975 Nela Park nomination form](https://www.clevelandheights.gov/DocumentCenter/View/12310/NR_NELAPark?bidId=); Case Western Reserve University, [Encyclopedia of Cleveland History: Nela Park](https://case.edu/ech/articles/n/nela-park).
  - Cleveland Architecture Foundation, [Nela Park history and pool dimensions](https://www.clevelandarchitecturefoundation.org/pdfs/CAFNewsletterNo3.pdf); American Ceramic Society, [Nela Park Building 322 / Lamp Laboratory](https://ceramics.org/wp-content/bulletin/2023/pdf/articles/F-Nela%20Park_may23_hi%20-res.pdf).
  - National Academies, [Joseph Burke memorial and GE ceramics research](https://www.nationalacademies.org/read/12884/chapter/5); Smithsonian, [GE NELA Park Collection](https://www.si.edu/object/archives/sova-nmah-ac-0789).
  - U.S. Department of Energy, [History of the light bulb](https://www.energy.gov/articles/history-light-bulb); Smithsonian, [Philips SL-18 and CFL development](https://www.americanhistory.si.edu/lighting/bios/vrenkn.htm).
- **Product-history sources used with limits**
  - General Electric, [company history (1980)](https://www.lamptech.co.uk/Documents/Companies/GE%20-%20The%20General%20Electric%20Story%20V4%20-%201980%20US.pdf); period GE product material is useful for catalog figures but later revisions must not be projected back onto the first lamp.
  - Lamptech, [GE Lucalox prototype record](https://www.lamptech.co.uk/Spec%20Sheets/D%20SHP%20GE%20LU500.htm) and [Sylvania Metal-Arc specimen record](https://www.lamptech.co.uk/Spec%20Sheets/D%20MHQ%20Sylvania%20M400.htm). These are specialist lamp-history records, not primary records; use their specimen-specific details as **APPROXIMATE**.
  - OpenStreetMap, [campus geometry trace](https://www.openstreetmap.org/way/392870325) and [pool trace](https://www.openstreetmap.org/way/391866718), for current map blockout only, not historical dimensions or building identity.
