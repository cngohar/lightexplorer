# Warren De la Rue’s Platinum-Coil Lamp Legend (c. 1840) — Research & Implementation Plan

The implemented parcel measurements, digitisation method and archive qualifications are recorded in the [architectural survey](SURVEY.md). The numbered Horwood plot is beside Blue Anchor Alley, south of the later works by the burial ground.

## Goal & Scope

The playable tech-tree milestone **`delarue-1840`** (**The De la Rue Platinum-Coil Legend**, `yearLabel: '1840'`, `branch: 'precursor'`, `col: 1, row: 1.25`) is an optional workshop in `src/data/tech-tree.ts`.

Unlike Davy (`1802`, `1808–10`) and Lindsay (`1835`), where contemporary printed reports anchor the invention, **modern lighting scholarship treats the `1820` / `1840` De la Rue vacuum platinum-coil lamp as unattested and probably a misattribution (legend)** rather than an established primary device. At the same time, two real, full-scale London venues from Warren De la Rue’s documented `1836–1840` electrical career—alongside **W. R. Grove’s** real `1840–41` luted-cap helical platinum lamp (*Phil. Mag.* Dec 1845)—provide rigorous primary grounding.

The playable chapter must therefore pair **two full-scale historical London settings** inside `delarue-1840` (`1 unit = 1 metre`, no compressed single-room mockups):
1. **Setting 1 · 110 Bunhill Row, Finsbury *(Private Workshop & Bench, 1836–1840)*:** De la Rue’s **primary-documented `1836–1837` copper-sulphate (`CuSO₄`) battery & platinum-wire ignition trials**, **Grove’s (`1840–41` / pub. `1845`)** primary-grounded helical platinum physics in a luted vessel alongside the **legend-based** evacuated tube simulation, and the **Historiography & Evidence Audit**.
2. **Setting 2 · 17 Edwards Street, Marylebone Institution *(Public Amphitheatre, 12 September 1836)*:** The documented **600-seat lecture theatre** where John Hemming and De la Rue’s **`232-pair` `CuSO₄` battery** struck a **`¾-inch` charcoal arc** and illuminated the room with the gaslights extinguished.

---

## Historical Grounding & Evidence Discipline

Following [PLAN-1802-DAVY-PLATINUM.md](../1802-davy-platinum/PLAN-1802-DAVY-PLATINUM.md), [PLAN-1808-DAVY-CARBON-ARC.md](../1808-davy-carbon-arc/PLAN-1808-DAVY-CARBON-ARC.md), and [PLAN-1835-LINDSAY-CONSTANT-LIGHT.md](../1835-lindsay-constant-light/PLAN-1835-LINDSAY-CONSTANT-LIGHT.md), every claim in the UI, ledger, and simulation must be tagged separately as **Documented (primary)**, **Documented (secondary)**, **Unattested / probable misattribution (legend)**, **Archival gap**, **Reconstructed assumption / hypothesis**, **Simulated**, or **Curatorial interpretation**.

### 1. Documented (Primary) — What Contemporaneous Records Actually Establish

- **Biographical & Career Anchor (Documented — primary archives, obituaries & authoritative biography):**
  - Born in **Guernsey on 15 or 18 January 1815** (*DNB* 1897 and Royal Society person record `NA3837` give 15 Jan; *1911 Britannica* gives 18 Jan), educated at the Collège Sainte-Barbe in Paris, entered his father Thomas De la Rue’s stationery, playing-card, and printing firm (**Thomas De La Rue & Co., 110 Bunhill Row, Finsbury, London**, occupied from **1833**), became a partner alongside Charles Button in **1839**, and married **Georgiana Bowles on 17 February 1840** (*DNB*; Royal Society `NA3837`).
  - *Monthly Notices of the Royal Astronomical Society* (*MNRAS* Vol. 50, No. 4, 14 Feb 1890, pp. 155–164) notes that *"the first scientific paper he appears to have published was one dated September 15, 1836, when he was living in Bunhill Row"*, and *Nature* (Vol. 40, No. 1019, 9 May 1889, pp. 26–28) confirms his early mechanical and chemical work took place in connection with Bunhill Row (before moving residence/observatory to Canonbury c. 1850, Cranford c. 1857, and **73 Portland Place** in 1873, confirmed by Royal Society `NA3837` and *MNRAS* 1890).
- **Early Scientific Bibliography (`1836–1848` window, Documented — primary & contemporary indices):**
  - The **Royal Society *Catalogue of Scientific Papers (1800–1863)***, Vol. II (1868), **6 entries spanning `1836–1848`** (plus astronomical/microscopical papers from `1849–1863`), **matched by *MNRAS* 50:155–164 (1890)** and ***1911 Britannica*** (`"between 1836 and 1848"`), records De la Rue’s early papers:
    1. *Phil. Mag.* IX (Dec 1836), pp. 484–487 (signed **`"Bunhill Row, Sept. 15, 1836."`**): *"On Voltaic Electricity, and on the effects of a battery charged with Sulphate of Copper."*
    2. *Phil. Mag.* X (Apr 1837), pp. 244–246 (*with Plate II figs. 6–11*, supplemented by Faraday’s Royal Institution lecture of 17 March 1837 noted in the same volume): *"On the effects of a Voltaic Battery charged with a solution of Sulphate of Copper."*
    3. *Chem. Soc. Mem.* I (1841–43), pp. 18–19 (*Proc.*): *"On the agency of Caloric in permanently modifying the state of aggregation of the molecules of bodies."*
    4. *Chem. Soc. Mem.* II (1843–45), pp. 300–305 / *Phil. Mag.* XXVII (1845), pp. 15–20 (read 17 Feb 1845): *"On the structure of Electro-precipitated Metals."*
    5. *Chem. Soc. Mem.* II (1843–45), pp. 393–394 / *Phil. Mag.* XXVII (1845), pp. 370–372: *"On a crystallized alloy of Zinc, Iron, Lead, and Copper."*
    6. *Chem. Soc. Mem.* III (1845–48), pp. 454–479 / *Phil. Mag.* XXXI (1847), pp. 471–497: *"On cochineal (Coccus cacti)."*
  - **Negative finding (Documented — absence of entry, not absolute impossibility):** Neither the Royal Society *Catalogue* (`1868`), nor *Nature* (`9 May 1889`), nor *MNRAS* (`14 Feb 1890`, listing his 1836–48 papers), nor the *DNB* (`1897`), nor *1911 Britannica* contains **any incandescent-lamp entry found** under Warren De la Rue (nor any British patent for such a lamp).
- **Documented `1836–1837` Electrical Apparatus & Split Bench vs. Lecture Trials (Documented — primary papers):**
  - **Single-cell & bench trials (*Phil. Mag.* IX, Dec 1836, pp. 484–485):**
    - *Elementary single cell + platina wire:* A single zinc plate (`4 × 2 in`) surrounded by copper in saturated `CuSO₄` maintained ignition of **`½ inch` of `1/30-inch` platina wire for ~2 hours** (*"as long as the zinc plate lasted"*). This is genuine, dated De la Rue + `CuSO₄` battery + incandescent platinum wire in open air.
    - *Three-plate bench trial:* Three `4-inch` zinc plates in a partitioned copper trough kept `1 in` of fine iron wire ignited for `4 hours`.
    - *Cruickshank & Wollaston bench trials:* A **100-pair Cruickshank** trough (`25 sq in` per plate) charged with cold saturated `CuSO₄` + `2 oz` measures nitric acid per `3 gal` yielded a **`⅜-inch`** charcoal arc (`¼-in` steel fusion, **`⅛-in` platina wire fused** by holding it near a copper disc for an arc, and `1 in` iron wire ignited; `12 pairs` of Wollaston `4-in` plates kept **`2.5 in`** of iron wire ignited).
  - **Marylebone Institution public demonstration (*Phil. Mag.* IX, Dec 1836, p. 486 — kept strictly separate from bench-only numbers):**
    - On **Monday, 12 September 1836**, President **John Hemming** lectured using De la Rue’s combined **232 pairs** (`100` Cruickshank + `132` Wollaston `4-in` plates) charged with `CuSO₄`.
    - Fired one hour after charging, it struck a **`¾-inch` charcoal arc**, deflagrated soda/sodium, *"all the other experiments before cited were repeated on a much grander scale"*, and **2 hours 15 minutes** after charging the charcoal points were relit to illuminate *"the spacious theatre, the gas having been extinguished."*
  - **April 1837 trough refinements (*Phil. Mag.* X, Apr 1837, pp. 244–246):** Detailed painted `5-in`-square (`4-in` plate) copper-cell troughs with **amalgamated zinc**, wooden groove spacers, copper overflow spouts/gutters, and long-necked funnel acid/salt replenishment so current remained continuous without hydrogen polarization drop-off.
  - *Crucial chronological guardrail:* De la Rue’s famous **14,600 (`EB1911`) / 15,000 (`DNB`, `MNRAS`) silver-chloride (`AgCl`) cell battery** built with Hugo Müller dates to **1868–1883**—nearly three decades after 1840—and must **never** appear in the 1840 scene.

### 2. Historiographical Audit — Why the c. 1840 / 1820 Lamp Is Classified as a Legend

- **Origin of the post-1905 `"De la Rue"` lamp story (`Documented — scholarly lamp historiography`):**
  - **David L. DiLaura** (*"Farewell to the Incandescent Lamp: A Retrospective to Recount, Assess, and Honor a Passing Technology"*, *LEUKOS* 5(3), Jan 2009, `doi:10.1582/leukos.2008.05.03.003`) traces the standard modern textbook story—a coiled platinum wire inside an evacuated glass tube with brass caps credited to `"De la Rue"` (sometimes conflated with `"de la Rive"`)—back to an apparent attribution error in **Edwin J. Houston’s *Electricity in Every-Day Life* (1905)**, carried downstream through GE lamp engineers **John W. Howell & Henry Schroeder** (*History of the Incandescent Lamp*, 1927, pp. 25–26: *"in 1820, when De la Rue made a lamp... It was supposed to have had a vacuum, but how this was accomplished is not clear"*), Arthur A. Bright Jr. (*The Electric-Lamp Industry*, 1949), *MRS Bulletin*, University of Houston *Engines of Our Ingenuity*, and modern popular summaries (`hist-delarue-1840`, BBC Science Focus).
  - DiLaura (2009) also cites **Edward J. Covington (2008)** concluding that no such vacuum platinum-coil lamp existed and that **neither Thomas nor Warren De la Rue** built one.
  - Because Howell & Schroeder sit downstream of Houston (1905), the glass-tube/brass-caps account is **not** independent `Documented (secondary)` evidence; it must be tagged **`Unattested / probable misattribution (legend)`**.
  - *Why `1820` fails for both De la Rues:* Although Howell & Schroeder wrote only `"De la Rue"` (and Warren’s father **Thomas De La Rue** was born in 1793, while Warren was born in Jan 1815), **no contemporary 1820 paper, lecture report, or patent exists for either man**. Likewise, pre-1905 specialist electrical histories (**Franklin Leonard Pope**, *Evolution of the Electric Incandescent Lamp*, 1889; **J. A. Fleming**, *1911 Britannica*, `"Lighting"`) omit De la Rue completely and begin enclosed incandescent lamp history with **Grove (1840/1845)** and **Frederick de Moleyns (BP 9053, 21 August 1841)**.
- **Where the coiled-platinum & luted-cap mechanics actually come from (`Documented — primary`):**
  - **W. R. Grove**, *"On the Application of Voltaic Ignition to Lighting Mines"*, *Phil. Mag.* XXVII (Dec 1845, pp. 442–445—published in the **exact same volume** as De la Rue’s electrotyping paper!), states that *"four or five years ago"* (`~1840–1841`) he enclosed a tight **helix of platinum wire** inside a **closed vessel of atmospheric air or other gas** (*not* a vacuum!), powered by two or three nitric-acid cells:
    - Primary form: inverted glass tumbler sealed at its mouth in distilled water, *"by the light of which I have experimented and read for hours"*.
    - Alternate sealing variant (exact match for the later `"brass caps"` motif): *"Instead of making the wires pass through water, they may be fixed to metallic caps well-luted to the necks of a glass globe."*
    - Grove explicitly credited **Faraday** with first proposing enclosure of a heated wire in a glass tube, noted **Boussingault** and **Auguste de la Rive** in the same paper (making a later *De la Rive / De la Rue* attribution slip plausible), and explained why tightly packed helical turns warm each other and reduce gaseous cooling loss.
  - Accordingly, **Stations 2–3 take their real coil-clustering and luted-cap mechanics from Grove (`1840–41` / pub. `1845`)**, while the evacuated `"1840 De la Rue"` tube-and-vacuum narrative is framed transparently as a **`Legend-based reconstruction`**.

- **Comparison: Pre-1835 Platinum & Arc Experiments vs. Lindsay (1835) vs. Grove / De la Rue (`c. 1840`):**

| Experiment / Pioneer | Date | Battery / Supply Scale | Emitter & Enclosure | Documented Output vs. Practical Lighting |
| :--- | :--- | :--- | :--- | :--- |
| **Humphry Davy** *(Royal Institution, `davy-1802`)* | 1802 | `150` Cu–Zn + `50` Ag–Zn (`4 in` plates, water + dilute `HNO₃`) | Thin **platinum slip**, uncoiled, **open air** | Incandesced white-hot, scintillated, and melted rapidly; lecture physics trial, not a lamp |
| **John George Children** *(Ferox Hall outbuilding lab, Tonbridge, Kent)* | 1809 & 1813/15 *(pub. Phil. Trans. 1809, 1815)* | **1809:** `20` Cu–Zn pairs (`4 × 2 ft` plates = `92,160 sq in`, `120 gal` acid). **1815:** `21` Wollaston pairs (`6 ft × 2 ft 8 in` = `32 sq ft/plate`, `945 gal` acid on hoist) | Straight **platinum wires** in **open air**: **1809** melted `18 in` (`1/30 in`), heated `3 ft` bright red in daylight (`4 ft` dark). **1815** heated **`5 ft 6 in`** (`11/100 in`) & **`8 ft 6 in`** red-hot in full daylight | Immense industrial-scale chemical battery in an outbuilding; open-air red heat only (not an enclosed reading or domestic lamp) |
| **Humphry Davy** *(RI `arc-1809`)* | 1808–10 *(pub. 1812)* | `2,000` double plates (`32 sq in` = `128,000 sq in`, basement porcelain troughs) | Charcoal electrodes (`4 in` open-air arch; `6–7 in` at `1/4 in Hg`) | Intense disruptive **carbon arc**, not resistive wire incandescence |
| **James Bowman Lindsay** *(Dundee / Thistle Hall, `lindsay-1835`)* | July–Oct 1835 *(lectures 1836–37)* | Small `"common chest"` model (`1 in` square plates reported 1847; unknown chemistry) | Unspecified emitter; burned **open air or *"in a glass tube without air"*** | **First documented reading-grade constant light** (`6–8 in` writing, `18 in` book reading, `2–3` lights) — genuinely **precedes** `1840` |
| **Warren De la Rue** *(`CuSO₄` bench & Marylebone trials)* | Sept 1836 & Apr 1837 *(Phil. Mag.)* | `1` Zn–Cu `CuSO₄` cell (`4×2 in`) up to `232` Cruickshank/Wollaston pairs | **½ in of `1/30-in` platina wire** ignited **~2 hours** (single cell, open air); `¾-in` charcoal arc lighting Marylebone theatre | Real, dated De la Rue `CuSO₄` endurance + wire ignition & hall arc demo—no incandescent lamp claimed |
| **Marcellin Jobard** *(Brussels, unbuilt in tree)* | 1838 | Conceptual / editorial proposal | Proposed **carbon rod/wire in vacuum** for mine lighting (*Le Courrier Belge*) | Unbuilt conceptual proposal (preceding Charles de Changy’s 1850s experiments) |
| **W. R. Grove** *(mine-lamp experiments, pub. 1845)* | `~1840–41` *(pub. Dec 1845)* | `2–3` Grove nitric-acid cells | **Tight helical platinum wire** in **air/gas** (water-sealed tumbler or **luted metallic caps on globe**) | Experimented and read by it *"for hours"*; primary source for coil self-heating and luted metallic caps |
| **De la Rue Lamp Legend** *(`delarue-1840`, unattested)* | c. 1840 *(1820 in post-1905 chain)* | `CuSO₄` cells *(1836–37 context)* | **Coiled platinum wire** inside **evacuated glass tube with brass end-caps** | **Unattested legend** (`Houston 1905 → H&S 1927`; refuted by Covington 2008 / DiLaura 2009); tech-tree edge to **De Moleyns (BP 9053, 21 Aug 1841)** tagged **`conceptual lineage`** (no documented influence) |

---

## Dual-Setting Full-Scale Architecture (No Compressed Single Room)

Per project architectural policy and explicit user direction, `delarue-1840` constructs **both historically documented London premises as switchable full-scale settings** (`1 unit = 1 metre`, `0.3048 m/ft`) inside the `CampusCanvas` architecture—never a small fictional single-room closet or tabletop-only cutout. Calibrated `1:1,056` Ordnance Survey traces and archival plates govern every surveyed dimension, while unrecorded interior spans are tagged **`Reconstructed assumption`**.

### Setting 1 · Thomas De La Rue & Co., 110 Bunhill Row, Finsbury, London *(c. 1836–1840 Private Workshop & Bench)*

- **Historical anchor (Documented):** Thomas De La Rue & Co. rented premises at **110 Bunhill Row, Finsbury**, from **1833**. Warren De la Rue dated his **15 September 1836** *Phil. Mag.* letter **`"Bunhill Row"`** (*MNRAS* 1890, p. 155), and carried out his early chemical and electrical work in connection with the manufactory (*Nature* 1889, pp. 26–27). Horwood’s numbered parcel adjoins Blue Anchor Alley. Its continuity with the 1840 tenancy is an **Archival gap**. The later works adjoined the burial ground farther north. [Architectural survey](SURVEY.md)
- **1840 vs. 1874 / 1940 archival boundary (`Documented` + `Archival gap`):**
  - The firm later expanded into a multi-block complex (Star, Crown, George, Mint & Featherstone Works), including purpose-built **Star Works** factory blocks erected in **1874**; those works were destroyed in the London Blitz (heavily bombed on the night of **29 December 1940**, following September 1940 raids; documented in Reading `MS 937 31/10`).
  - **Archival gap:** **No 1840 interior laboratory floor plan is known**, and Reading `MS 937 8/4` (1856 illustrated price-list exterior block/print of Bunhill Row) is an un-digitized physical archive item (`reading.ac.uk` catalogue only). Therefore, the 1840 workshop room must **never** copy the rebuilt 1874 Star Works geometry blindly.
- **Phase 0 survey tasks required before 3D meshing Setting 1:** Extract the pre-1874 street frontage and plot width from **Horwood (`1792–99`) / Greenwood (`1827`)** alongside calibrated **`1:1,056` OS London sheets (1873–75 & 1893–95)** and Goad Vol. VI to isolate pre-1874 building fabric cleanly; tag internal partitions/room heights as `Reconstructed assumption` with explicit section cuts.
- **Experiments hosted in Setting 1:** De la Rue’s `1836–37` private `CuSO₄` bench trials (`4×2 in` single cell holding `½ in` of `1/30-in` platina wire `~2 h`; `5-in` painted copper-cell trough bank), Grove’s (`1840–41` / pub. `1845`) luted-cap platinum helix physics + legend-based piston-pumped evacuated tube trial (`°F` dial), and the Historiography & Cost Ledger.

### Setting 2 · Marylebone Literary & Scientific Institution, 17 Edwards Street, London *(12 September 1836 Amphitheatre Demonstration)*

- **Historical anchor (Documented primary):** Opened in **December 1833** inside the former **Viscount Wentworth townhouse** at **`17 Edwards Street`** (between **Orchard Street** and **Duke Street**, backing onto **Edwards Mews**; later renamed/absorbed into **Lower Seymour Street / Wigmore Street** in 1923, subsequently Steinway Hall / Grotrian Hall, demolished `1938` for Selfridges). It is the **only** building where De la Rue’s apparatus is contemporaneously recorded lighting an entire interior room (*Phil. Mag.* IX, Dec 1836, p. 486).
- **Full-scale visual & cartographic evidence already inspected (`Documented`):**
  - **Calibrated OS footprints:** **NLS 1870s & 1890s `1:1,056` OS sheets** reproduced via UCL *Survey of London* (showing the rear hall block extending back toward Edwards Mews).
  - **1835 interior architecture (`T. M. Baynes, 4 March 1835` lithograph, City of Westminster Archives):** Inaugurated Feb–Mar 1835 under Lord Brougham as a **600-seat amphitheatre** (later enlarged to 1,000 seats in **1851**—which must **not** be anachronistically applied to 1836): tiered seating around three sides, sloped ceiling rising to a **central rectangular skylight**, **two suspended two-branch gasoliers**, grand **Corinthian-pilastered arched proscenium/apse** framing the lecture bench and arched fanlight window behind, side gallery recesses, and circular oculus. The front townhouse housed a library, reading room, and chess room (*"while a museum and a laboratory were also planned"*, UCL *Survey of London*—keep planned status explicit in plaques rather than inventing an unattested private lab there).
- **Experiment hosted in Setting 2:** Mr. **John Hemming’s** Monday **12 September 1836** lecture using De la Rue’s coupled **232 pairs** (`100` Cruickshank `25 sq in` + `132` Wollaston `4-in` pairs) charged with saturated `CuSO₄` (`+ 2 measured oz HNO₃ per 3 gal`): `¾-inch` charcoal arc + soda deflagration 1 h after charging, then **gaslights extinguished at `2 h 15 m`** while relighting the charcoal points to illuminate *"the spacious theatre"*.

---

## Period Props, Physics & Numerical Standards

### 3. Explicit Prop & Terminology Guardrails (No Anachronisms)

| Element | Historical Status & Fix |
| :--- | :--- |
| **Lamp identity & edge** | **`Unattested / probable misattribution (legend)`**. Display `1840` on timeline alongside `1820` post-1905 legend note; label tech-tree edge `delarue-1840 → demoleyns-1841` as **`conceptual lineage`** (no documented influence). |
| **Cell selector (`No 1843 Rheostat`)** | Charles Wheatstone introduced and named the **rheostat** in his **1843 Bakerian Lecture** (*Phil. Trans.* 1843, `jstor-108382`). In `1840`, adjust current **only via `4 / 8 / 12` cell series brass bridge bars** (no rheostat). |
| **Terminology (`No "filament"`)** | DiLaura (2009) notes Edison first coined/standardized **`"filament"`** for lamp burners; De la Rue (1836) wrote **`"platina wire"`** and Grove (1845) wrote **`"coil"` / `"helix"` / `"spiral"`**. Never use `"filament"` in 1840 in-world labels or ledger prose. |
| **In-world temperature gauge (`°F`)** | Following **J. W. Draper** (*Phil. Mag.* XXX, 1847, pp. 345–360, platinum incandescence measured in **Fahrenheit**), display **`°F`** on the bench dial/thermometer (`~2690–3104 °F` working glow, `3214 °F` fusion), keeping optional **`K` (`°F`)** readout in the **`Simulated`** telemetry panel. |
| **Tube, luted caps & coil** | Cylindrical glass tube with metallic end-caps luted with resin/wax (**Grove 1845** `"metallic caps well-luted"` primary variant; legend attribution to De la Rue noted explicitly). Tight **platinum helix / spiral** contrasted against a **straight platina wire** control (**Grove 1845** thermal clustering physics). |
| **1840 Battery supply** | Bench cells grounded in **De la Rue 1836–37 *Phil. Mag.* X**: `5-in` (`4-in` plate) painted copper cells, **amalgamated zinc**, saturated **`CuSO₄`** (`+ 2 oz HNO₃ / 3 gal` 1836 context), overflow gutters, and long-necked funnel refresh—explicitly **not** his 1868–83 AgCl battery. |

### 4. Simulated Physics & Calibrated Benchmarks (`Simulated` / `Curatorial`)

- **Unified Platinum Thermal Window (consistent across all stations, simulation, and tests):**
  - **Glowing band:** **`1750–1980 K` (`2690–3104 °F`)** (below `~1500 K / 2240 °F`, glow is dim red/orange).
  - **Steady milestone criterion:** Sustain **`≥ 1800 K` (`≥ 2780 °F`)** for **10 seconds** without melting.
  - **Melting / burnout ceiling:** **`2041 K` (`3214 °F`)** (`platina coil fused`).
- **Calibrated Vacuum Benchmarks:**
  - **Open air:** `760 mmHg` (vigorous convective cooling & surface volatilization/embrittlement).
  - **Pre-1855 mechanical piston air-pump floor:** **`~0.5 mmHg`** (oil-sealed/greased piston floor; DiLaura 2009 / pre-1855 practice).
  - **Leaky resin-luted brass-cap steady-state drift (`legend-based seal behavior`):** **`~8 mmHg`** equilibrium/creep ceiling due to cement/wax joint leakage, visually explaining why brass-capped mechanical tubes could not sustain a high vacuum.
  - **Curatorial comparison benchmarks:** **`1865` Sprengel mercury-drop pump (`~10⁻³ mmHg`)** and **`1879` Edison Geissler + Sprengel globe (`~8 × 10⁻⁴ mmHg`, ~1/1,000,000 atm)**.
- **Simulated Story Claim & Economics (`Simulated`):**
  - Tag **"Helical coil in partial vacuum (`~0.5–8 mmHg`) outperforms open-air platina strips"** explicitly **`Simulated` (`legend-based demonstration`)**, contrasted with Grove’s (`1840/1845`) real closed air/gas vessel.
  - Economic Ledger computes **cost per 1,000 lumen-hours** comparing (a) platinum wire + zinc/`CuSO₄` consumption in 1840, (b) 1840 London coal gas, and (c) Menlo Park 1879 carbon-lamp dynamo power (`curatorial comparison`).

### 5. Verified Sources & Verification Status (Candidate `DELARUE_SOURCES`)

URL statuses checked live on **9 December 2026**:

| Source ID / Citation | Work / Repository | Verified URL | Live Check | Claims Supported |
| :--- | :--- | :--- | :--- | :--- |
| `delarue-philmag-1836` | Warren De la Rue, *"On Voltaic Electricity..."*, *Phil. Mag.* IX (Dec 1836), pp. 484–487 | `https://archive.org/details/bub_gb_ewBbAAAAQAAJ` | **HTTP 200** + OCR read | `"Bunhill Row, Sept. 15, 1836"`; single-cell `½ in` `1/30-in` platina wire ignited `~2 h`; bench Cruickshank/Wollaston trials; `12 Sep 1836` Marylebone `232-pair` `¾-in` charcoal arc |
| `delarue-philmag-1836-pdf` | Same 1836 paper (Electrochem. Soc. scan) | `https://knowledge.electrochem.org/estir/hist/hist-26-Rue.pdf` | **HTTP 200** | Clean archival PDF mirror of Dec 1836 paper |
| `delarue-philmag-1837` | Warren De la Rue, *"On the effects of a Voltaic Battery..."*, *Phil. Mag.* X (Apr 1837), pp. 244–246 | `https://archive.org/details/londonedinburghp10lond` | **HTTP 200** + OCR read | Amalgamated zinc, painted `5-in` copper cells, gutters & funnel refresh; Faraday `17 Mar 1837` RI lecture |
| `grove-philmag-1845` | W. R. Grove, *"On the Application of Voltaic Ignition to Lighting Mines"*, *Phil. Mag.* XXVII (Dec 1845), pp. 442–445 | `https://archive.org/details/londonedinburghp27lond` | **HTTP 200** + OCR read | `1840–41` helical platinum lamp in air/gas, `"metallic caps well-luted"` variant, Faraday, Boussingault & De la Rive; De la Rue paper (pp. 15–20) |
| `children-philtrans-1809` | J. G. Children, *Phil. Trans.* 99 (1809), pp. 32–38 | `https://archive.org/details/jstor-107250` | **HTTP 200** + OCR read | Pre-1835 platinum wire ignition (`92,160 sq in` plates; `18 in` fused / `3 ft` bright red in air) |
| `children-philtrans-1815` | J. G. Children, *Phil. Trans.* 105 (1815), pp. 363–374 | `https://archive.org/details/jstor-107374` | **HTTP 200** + OCR read | Pre-1835 giant Tonbridge battery (`32 sq ft/plate`, `5 ft 6 in` & `8 ft 6 in` platinum wire red-hot in daylight) |
| `wheatstone-1843` | Charles Wheatstone, Bakerian Lecture, *Phil. Trans.* (1843) | `https://archive.org/details/jstor-108382` | **HTTP 200** | Establishes **1843** introduction of the rheostat (justifying its exclusion from 1840) |
| `royal-soc-cat-1868-delarue` | Royal Society *Catalogue of Scientific Papers (1800–1863)*, Vol. II (1868) | `https://archive.org/details/b24750475_0002` | **HTTP 200** + OCR read | Lists `6` early papers (`1836–1848`) + later astronomy/microscopy (`1849–1863`); no incandescent-lamp entry found |
| `nature-1889-delarue-obit` | *Nature* Vol. 40, No. 1019 (9 May 1889), pp. 26–28 | `https://archive.org/details/sim_nature-uk_1889-05-09_40_1019` | **HTTP 200** + OCR read | Bunhill Row, Canonbury/Cranford career, 1851 envelope machine; no incandescent-lamp entry found |
| `mnras-1890-delarue-obit` | E. B. Knobel, *MNRAS* Vol. 50, No. 4 (14 Feb 1890), pp. 155–164 | `https://archive.org/details/monthly-notices-of-the-royal-astronomical-society_1890-02-14_50_4` | **HTTP 200** + OCR read | `"living in Bunhill Row"` (1836), 1836–48 paper list (*Caloric*, *Electro-precipitated Metals*, *Alloy*, *Cochineal*), workshop craft; no lamp entry |
| `royalsoc-na3837` | Royal Society Biographical Record `NA3837` | `https://catalogues.royalsociety.org/CalmView/rdf/persons/NA3837` | **HTTP 200** + XML read | Confirms `15 Jan 1815` birth & **`73 Portland Place`** address (`19 Apr 1889` death) |
| `ucl-survey-marylebone` | UCL *Survey of London*, *"Marylebone Literary and Scientific Institution"* (2019) | `https://blogs.ucl.ac.uk/survey-of-london/2019/11/01/marylebone-literary-and-scientific-institution/` | **HTTP 200** + images read | 17 Edwards St history, Baynes 1835 600-seat amphitheatre lithograph, NLS 1870s/1890s OS cutouts |
| `dnb-1897-delarue` | P. J. Hartog, *DNB* Vol. 49 (1897) via Wikisource | `https://en.wikisource.org/wiki/Dictionary_of_National_Biography,_1885-1900/Rue,_Warren_de_la` | **HTTP 200** + text read | `15 Jan 1815` birth, `1836` battery, Portland Place (`1873`), `1868–83` AgCl battery (`15,000` cells) |
| `eb1911-delarue` | *1911 Encyclopædia Britannica*, `"De la Rue, Warren"` | `https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/De_la_Rue,_Warren` | **HTTP 200** + text read | `18 Jan 1815` birth variant, `1836–1848` chemical/electrical papers, `14,600` AgCl cells (`1868–83`) |
| `eb1911-lighting` | J. A. Fleming et al., *1911 Encyclopædia Britannica*, `"Lighting"` | `https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Lighting` | **HTTP 200** + text read | Standard pre-H&S electrical history starts enclosed incandescent lineage at De Moleyns (`BP 9053`, `21 Aug 1841`) |
| `pope-1889-incandescent` | F. L. Pope, *Evolution of the Electric Incandescent Lamp* (1889) | `https://archive.org/details/evolutionofelect00popeuoft` | **HTTP 200** | Earliest enclosed lamps cited: Grove (`1840/45`) & De Moleyns (`1841`) |
| `howell-schroeder-1927` | J. W. Howell & H. Schroeder, *History of the Incandescent Lamp* (1927), pp. 25–26 | `https://archive.org/details/historyofincande00howe` | **HTTP 200** + OCR read | Repeats `1820` `"De la Rue"` glass-tube / brass-cap / coil story downstream of `1905` |
| `hist-delarue-1840` *(existing)* | BBC Science Focus (`src/data/sources.ts:1080`) | `https://www.sciencefocus.com/science/who-really-invented-the-light-bulb` | **HTTP 200** | Keep registered as modern secondary `1840` summary, annotated as legend-derived |
| *DiLaura 2009 / Covington 2008 / Houston 1905* *(bibliographic citations; publisher URLs `403`/paywalled)* | D. L. DiLaura, *LEUKOS* 5(3) (Jan 2009), `doi:10.1582/leukos.2008.05.03.003` (citing E. J. Covington 2008 & E. J. Houston, *Electricity in Every-Day Life*, 1905) | `https://bulbs.2yr.net/history-of-the-incandescent-lamp-chapter1.php` *(HTTP 200 context)* | **DOI verified via Crossref** *(Academia PDF `403` to bots)* | Traces post-1905 `"De la Rue"` lamp story to Houston (1905); Covington (2008) & DiLaura (2009) flag lamp as probable ghost/misattribution, `~0.5 mmHg` pre-1855 piston pump floor, Sprengel `~10⁻³ mmHg`, Edison `~8×10⁻⁴ mmHg`, and Edison coining `"filament"` |
| *Draper 1847* | J. W. Draper, *"On the Production of Light by Heat"*, *Phil. Mag.* XXX (1847), pp. 345–360 | — *(bibliographic)* | Grounded via summary | Platinum strip thermal incandescence benchmarked in **°F** (`~977–1006 °F` glow onset) |

---

## Target Architecture & Graph Invariants

Promote `delarue-1840` to `buildState: 'built-era'`, `eraId: 'delarue-1840'`, while **explicitly keeping `optionalResearch: true`** in `src/data/tech-tree.ts`.

- **Critical graph invariant (`src/lib/tech-tree.ts:112`):** `collectGatingAncestors` currently walks past `delarue-1840` because its `buildState === 'not-built'`. Once `delarue-1840` becomes `'built-era'`, omitting `optionalResearch: true` would force `edison-1879` (via `swan-1878 -> demoleyns-1841 -> delarue-1840`) to treat De la Rue as a mandatory blocker before Menlo Park, breaking `davy-1802 → edison-1879` progression and failing `src/lib/tech-tree.test.ts`. Setting `optionalResearch: true` (matching `arc-1809` and `lindsay-1835`) preserves campaign progression cleanly while enabling `lindsay-1835 → delarue-1840`, with the outgoing edge to `demoleyns-1841` documented as **`conceptual lineage`**.
- **Full-Scale Dual-Venue Campus:** Build `src/components/light-explorer/scene/delarue/` on `CampusCanvas` (`1 unit = 1 metre`), supporting switching seamlessly between **Setting 1 (`bunhill-row`: 110 Bunhill Row)** and **Setting 2 (`marylebone-1836`: 17 Edwards Street Amphitheatre)** via HUD/station toggle (while sharing `delarue-1840` state, ledger, and milestones).

---

## Visitor Loop & Working Stations (Both Full-Scale Settings)

### Setting 1 · 110 Bunhill Row, Finsbury (`bunhill-row`)

1. **Arrival · Bunhill Row Street Elevation:**
   - Start across Bunhill Row and walk across the carriageway into the pre-1874 workshop threshold (`Reconstructed assumption` tagged on unrecorded interior spans).
   - Opening plaque explains cleanly: **the c. 1840 / 1820 De la Rue vacuum platinum-coil lamp is an unattested legend** (`Houston 1905 → H&S 1927`, questioned by `Covington 2008 / DiLaura 2009`), so Setting 1 pairs **De la Rue’s documented `1836–37` `CuSO₄` batteries** with **Grove’s (`1840–41` / pub. `1845`) luted-cap platinum helix physics** and the **legend-based evacuated tube simulation**.
2. **Station 1 · Copper-Sulphate Voltaic Trough & 1836 Platinum-Wire Test (`1836–37` Grounded Supply):**
   - Inspect **De la Rue’s documented single `4 × 2 in` Zn–Cu `CuSO₄` cell** holding **`½ in` of `1/30-in` platina wire incandescent for ~2 hours** in open air (*Phil. Mag.* Dec 1836, p. 484), alongside a multi-cell bank built on his **April 1837 *Phil. Mag.* X** painted `5-in` copper cells with **amalgamated zinc**, overflow gutters, and long-necked funnel refresh.
   - Select **`4`, `8`, or `12` cells in series** using **brass bridge bars only** (no 1843 rheostat).
3. **Station 2 · Grove Luted-Cap Vessel & Piston Air-Pump Bench:**
   - Fit either a **straight platina wire control** or a **tight platinum helix / spiral** (`TechNodeIcon.tsx` `vacuum-coil` silhouette; never labeled `"filament"`).
   - Compare **Grove’s (`1845`) closed air/gas vessel with `"metallic caps well-luted"`** against the **legend-based evacuated glass tube**: operate the pre-1855 mechanical piston air-pump down toward **`~0.5 mmHg`**, then observe the leaky cement/wax brass-cap joints creep toward **`~8 mmHg`** equilibrium (read-only toggle compares **1865 Sprengel `~10⁻³ mmHg`** and **1879 Edison `~8 × 10⁻⁴ mmHg`**).
4. **Station 3 · Thermal Margin & Incandescence Trial (Workbench Dial in `°F`):**
   - Close the bench contact switch and observe the **physical `°F` dial** (Draper 1847) alongside simulated **`K`** diagnostics.
   - Compare straight platina wire vs. platinum helix and air (`760 mmHg`) vs. mechanical partial vacuum (`~0.5–8 mmHg`) inside the **`1750–1980 K` (`2690–3104 °F`)** glow band just beneath platinum’s **`2041 K` (`3214 °F`)** melting point.
   - Sustain a steady **`≥ 1800 K` (`≥ 2780 °F`) glow for 10 seconds** without fusing the coil to record the trial and unlock the `delarue-1840` milestone.
5. **Station 4 · Historiography, Cost Ledger & Travel Door to Marylebone:**
   - **Legend & Evidence Audit:** Interactive timeline (**Houston 1905 → Howell & Schroeder 1927 → Covington 2008 / DiLaura 2009**); split bench vs. **12 Sep 1836 Marylebone** trials; **RS Catalogue (`1836–1848`) & `Nature` / `MNRAS` (`50:155–164`)** silences; real **Children (`1809/1815`)**, **Lindsay (`1835`)**, **Jobard (`1838`)**, **Grove (`1840/1845`)**, and **De Moleyns (`BP 9053, 21 Aug 1841`)**; plus the calibrated **`1:1,056` OS site plan**.
   - **Cost Ledger (`Simulated`):** Cost per 1,000 lumen-hours comparing 1840 platinum + zinc/`CuSO₄` vs. 1840 London coal gas vs. 1879 dynamo/carbon.
   - **Venue Transfer:** Cross the workshop threshold or trigger the HUD setting switch to visit **Setting 2 (`17 Edwards Street`)**.

### Setting 2 · 17 Edwards Street, Marylebone Institution (`marylebone-1836` — `12 Sep 1836`)

6. **Arrival · Edwards Street Frontage & Townhouse Passage:**
   - Start across **17 Edwards Street** (calibrated `1:1,056` OS townhouse width between Orchard St & Duke St), walk past the front townhouse’s library/reading/chess rooms (plaque noting UCL *Survey of London* record that museum & laboratory were planned), and enter the **600-seat amphitheatre** modeled from **T. M. Baynes’s 4 March 1835 lithograph** (Corinthian proscenium/apse, arched fanlight, tiered seating on three sides, central skylight, two suspended two-branch gasoliers).
7. **Station 5 · `232-Pair` Lecture Battery & Gas-Extinguished Theatre Arc (`12 Sep 1836`, *Phil. Mag.* IX, p. 486):**
   - Inspect Mr. **John Hemming’s** lecture table wired to De la Rue’s coupled **`232` pairs** (`100` Cruickshank `25 sq in` + `132` Wollaston `4-in` plates) charged with saturated `CuSO₄` (`+ 2 measured oz HNO₃ per 3 gal`).
   - Run the documented evening timeline toggle: **1 h after charging** (strike the **`¾-inch` charcoal arc** and soda deflagration) → **`2 h 15 m` after charging** (extinguish the two suspended gasoliers and relight the charcoal points so the arc illuminates *"the spacious theatre"*).
   - Walk back out to Edwards Street or switch cleanly back to **Setting 1 (`110 Bunhill Row`)**.

---

## Code Touchpoints

- **Phase 0 Architectural Survey & Dual-Setting Layouts (`src/components/light-explorer/scene/delarue/`):**
  - `delarue-bunhill-layout.ts`: calibrated pre-1874 `110 Bunhill Row` coordinate transform from Horwood/Greenwood/OS `1:1,056`, street/workshop footprint, section-cut markers (`Reconstructed assumption`), collisions, and route grid.
  - `delarue-marylebone-layout.ts`: calibrated `17 Edwards Street` transform from NLS `1:1,056` OS + `T. M. Baynes (1835)` amphitheatre proportions (tiered gallery, skylight, Corinthian apse, 2 gasoliers, lecture table), collisions, and route grid.
  - `DeLaRueBunhillBuilding.tsx` & `DeLaRueMaryleboneTheatre.tsx`: full-scale 3D shells for both venues, period street contexts, and provenance plaques distinguishing surveyed footprints/1835 lithograph from section-cut assumptions.
- **Data & Source Registry:**
  - `src/data/delarue-era.ts` *(new)*: verified `DELARUE_SOURCES`, `DELARUE_EVIDENCE` (tagged with `Unattested / probable misattribution (legend)`, `Documented (primary)`, `Archival gap`, `Simulated`, `Curatorial`), `4/8/12` bank presets, calibrated vacuum constants (`0.5`, `8`, `1e-3`, `8e-4` mmHg), unified thermal window (`1750–1980 K`, `1800 K`, `2041 K` + `°F`), Marylebone `232-pair` demo parameters, and cost-ledger constants.
  - `src/data/sources.ts`: register `DELARUE_SOURCES` and annotate `hist-delarue-1840`.
  - `src/data/eras.ts`: add `delarue-1840` (`year: 1840`, `period: '1840'`, `sceneId: 'delarue-1840-london'`) after `lindsay-1835`.
  - `src/data/tech-tree.ts`: promote `delarue-1840` to `buildState: 'built-era'`, `eraId: 'delarue-1840'`, **`optionalResearch: true`**, keeping `prerequisites: ['lindsay-1835']`, tagging outgoing edge to `demoleyns-1841` as conceptual lineage in UI/ledger notes.
- **Store, Routing & Gateway:**
  - `src/lib/store/types.ts` (`EraId`, `AppView`, active `DeLaRueVenue = 'bunhill-row' | 'marylebone-1836'`), `src/lib/store/slices/shell.ts` (mark `delarue-1840` walkable + venue switcher action).
  - `src/components/light-explorer/gateway/workshops.ts`, `BulbSilhouette.tsx` (horizontal brass-capped tube + coil silhouette), `TimelineGateway.tsx`, `LightExplorerApp.tsx`.
- **Achievements, Milestones & Semantic Layer:**
  - `src/lib/achievements.ts`, `src/lib/lab-milestones.ts`, `AchievementCabinet.tsx`, `CoachMarks.tsx`, `SemanticLayer.tsx`.
- **Apparatus & Simulation (`src/components/light-explorer/scene/delarue/`):**
  - `delarue-simulation.ts`: pure reducer & thermal/pressure physics (`4/8/12` `CuSO₄` series selection, straight vs. coiled geometry, `0.5 mmHg` pump floor + `~8 mmHg` cap-leak drift, `1750–1980 K` glow band, `≥ 1800 K` 10 s win rule, `2041 K` melt cutoff, `°F`/`K` output, Marylebone `232-pair` `1 h / 2 h 15 m` theatre arc state, cost ledger).
  - `DeLaRueCampus.tsx`, `DeLaRueTubeRig.tsx` (tube, luted caps cutaway/X-ray, helical wire mesh), `DeLaRuePump.tsx` (piston air-pump, mercury manometer, `°F` dial), `DeLaRueArcBench.tsx` (232-pair trough + charcoal arc + theatre gasolier dimming for Setting 2), `DeLaRueHud.tsx` (with Setting 1 / Setting 2 switch), `delarue-note.ts`, `delarue.test.ts`.
- **Existing Tests Requiring Planned Update:**
  - `src/lib/tech-tree.test.ts` (lines 68–79): update `complete['delarue-1840']` assertion to `'available'` after `lindsay-1835` while confirming `davy-1802 → edison-1879` remains unblocked (`optionalResearch: true`).

---

## Verification Plan

1. **Dual-Venue Cartographic Audit (Phase 0):** Verify calibrated scales (`px/m`) on **both** venues (`110 Bunhill Row` pre-1874 trace from Horwood/Greenwood/OS `1:1,056` and `17 Edwards Street` trace from NLS OS `1:1,056` + `Baynes 1835`), `delarue.test.ts` geometry & door span checks, and strict separation between surveyed footprints and `Reconstructed assumption` section cuts.
2. **Simulation & Graph Tests:**
   - `delarue.test.ts`: verify `4/8/12`-cell steps (no rheostat), `0.5 mmHg` pump floor vs. `8 mmHg` leak equilibrium, straight vs. coiled heat balance, unified `1750–1980 K` / `≥ 1800 K` (`2780 °F`) / `2041 K` (`3214 °F`) thresholds, Marylebone `232-pair` `1 h / 2 h 15 m` gas-extinguished arc state, tick-rate invariance, street-to-street pathfinding in both settings, and cost math.
   - `tech-tree.test.ts`: verify `lindsay-1835` unlocks `delarue-1840`, `delarue-1840` stays optional, `demoleyns-1841` stays `not-built`, and `DELARUE_SOURCES` resolve in `SOURCE_MAP`.
3. **Build & Type Checks:** `npx tsc --noEmit`, `npm run build`, and `npm run lint`.
4. **Interactive Walkthrough:** Enter from Tech Tree and Timeline Carousel onto Setting 1 (`110 Bunhill Row`), inspect the single-cell 1836 platina wire trial, switch `4/8/12` `CuSO₄` cells, compare air vs. piston-pumped (`~0.5–8 mmHg`) straight and coiled runs on the `°F` dial, sustain `≥ 1800 K` (`≥ 2780 °F`), fuse a coil above `2041 K`, inspect the Houston-1905/Covington-2008/DiLaura-2009 Legend Audit + OS map overlay, switch to Setting 2 (`17 Edwards Street`), walk into the 600-seat amphitheatre, run the `12 Sep 1836` `232-pair` charcoal arc with gasoliers extinguished at `2 h 15 m`, walk back out, and verify mobile portrait/landscape, `low` quality, and `reduced` motion.
