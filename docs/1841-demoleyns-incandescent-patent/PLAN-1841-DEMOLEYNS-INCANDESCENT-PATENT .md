# Frederick de Moleyns’ Incandescent Lamp Patent (BP 9053, 1841) — Research & Implementation Plan

**Status:** Implemented as an optional third-person workshop (`built-era` · `demoleyns-1841`)  
**Tech-Tree Slot:** `col: 1, row: 2.05` · `branch: 'precursor'` · `yearLabel: '1841'`  
**Research Date:** 9 December 2026

---

## Goal & Scope

Implement playable 3D support for the existing tech-tree milestone **`demoleyns-1841`** (**De Moleyns Incandescent Patent**, `1841`, `precursor` branch, `col: 1, row: 2.05`) in `src/data/tech-tree.ts`.

On **21 August 1841**, **Frederick de Moleyns** (born Frederick William Beaufort Mullins, 1804–1854), residing in **Cheltenham, England**, was granted **British Patent No. 9053**—widely recognized as the **first granted patent for an incandescent electric lamp**. Unlike `delarue-1840` (an unattested 20th-century attribution legend paired with De la Rue’s real 1836–37 `CuSO₄` batteries and Grove’s 1840–41/1845 helical platinum lamp), De Moleyns’ 1841 invention is anchored in a **sealed British patent** later cited in U.S. Supreme Court incandescent-lamp litigation (*159 U.S. 465*, 1895) and grounded in his documented **1836–1837** *Philosophical Magazine* and Royal Institution voltaic-battery publications.

The playable chapter should place visitors in a **full-scale 1841 Cheltenham gentleman-scientist workshop** (`CampusCanvas`, `1 unit = 1 metre`), pairing:
1. **Mullins / De Moleyns’ Documented `1836–1841` Sustaining Voltaic Supply:** Silk/pig’s-bladder porous-partition cells (*Phil. Mag.* Oct 1836, No. 54, pp. 283–286), early **caoutchouc (rubber)-insulated leads** (*Phil. Mag.* Aug 1836, No. 52, p. 120), and (as a secondary variant documented in a later Wikimedia-digitized edition of Napier’s *Manual of Electro-Metallurgy*) his **Grove-variant cell** using **muriate of ammonia (`NH₄Cl`)** on zinc and **nitrate of ammonia (`NH₄NO₃`)** in the porous platinum pot.
2. **The BP 9053 Spherical Globe & Gravity-Feed Charcoal Burner:** A partially evacuated spherical glass globe containing **two opposing platinum wire coils/spirals** bridged by **finely pulverized boxwood charcoal** (or plumbago) fed downward from an upper vertical glass tube—highlighting both its conceptual breakthrough (enclosed carbon + vacuum) and the physical failure modes (soot blackening, unstable powder bridging, incomplete hand-pump evacuation, and primary-cell exhaustion) that left commercial lighting to Swan (`1878`) and Edison (`1879`).

---

## Historical Grounding & Evidence Discipline

Following [PLAN-1802-DAVY-PLATINUM.md](../1802-davy-platinum/PLAN-1802-DAVY-PLATINUM.md), [PLAN-1808-DAVY-CARBON-ARC.md](../1808-davy-carbon-arc/PLAN-1808-DAVY-CARBON-ARC.md), [PLAN-1835-LINDSAY-CONSTANT-LIGHT.md](../1835-lindsay-constant-light/PLAN-1835-LINDSAY-CONSTANT-LIGHT.md), and [PLAN-1840-DELARUE-PLATINUM-COIL.md](../1840-delarue-platinum-coil/PLAN-1840-DELARUE-PLATINUM-COIL.md), every claim in the UI, ledger, and simulation must be tagged separately as **Documented (primary)**, **Documented (secondary)**, **Discrepancy / secondary error**, **Archival gap**, **Reconstructed assumption / hypothesis**, **Simulated**, or **Curatorial interpretation**.

### 1. Biographical & Career Anchor (`Documented — primary archives & authoritative biography`)

- **Birth, Education & Politics (`29 June 1804 – 17 March 1854`, `Documented — History of Parliament & DIB`):**
  - Born **29 June 1804**, **Frederick William Beaufort Mullins** (eldest son of the Hon. and Rev. Frederick Ferriter Mullins and grandson of Thomas Mullins, **1st Baron Ventry**; *History of Parliament*, Stephen Farrell; *Dictionary of Irish Biography* notes County Kerry birthplace).
  - Educated at **Trinity College, Dublin**, and trained as a barrister; married Lucia Broughton in **1826** (*History of Parliament*).
  - Served as **Whig/Liberal Member of Parliament for County Kerry (1831–1837)**; Daniel O’Connell stood by him in 1834 for tactical reasons, and his 1837 election defeat stemmed from absenteeism and wayward behaviour (*History of Parliament*).
- **1836–1841 Voltaic, Insulation & Spongy-Platinum Publications (`Documented — primary journals & secondary manuals`):**
  - Prior to patenting his electric lamp, Mullins published actively on electrochemistry and magnetoelectric power in *The London and Edinburgh Philosophical Magazine and Journal of Science*:
    - ***Phil. Mag.*, Series 3, Vol. 9, No. 52 (August 1836), p. 120** *(also cited alongside Vol. 9, p. 222)*: Paper on magneto-electrical machines and the **use of caoutchouc (rubber) for insulation in voltaic batteries**—the **primary source** behind later biographical recognition (including `dib.ie`) of Mullins as an early pioneer of rubber electrical insulation.
    - ***Phil. Mag.*, Series 3, Vol. 9, No. 54 (October 1836), pp. 283–286:** *"Observations on the construction of voltaic batteries; with a description of a battery exhibited at the Royal Institution"* by Fred. Wm. Mullins—detailing his **sustaining voltaic cell** with porous organic membranes (**silk** and **pig’s bladder**), demonstrated at the **Royal Institution, London (1836)** and followed in Sturgeon’s *Annals of Electricity* (1837, including *Bachhoffner’s Improvement of Mullins’s Sustaining Voltaic Battery*).
    - ***Phil. Mag.*, Series 3, Vol. 10, No. 58 (January 1837), pp. 12–13:** *"On a Mode of obtaining increased Power from Magnetoelectric Machines; in Reply to the Rev. W. Ritchie"* by Fred. W. Mullins.
    - **De Moleyns’ `NH₄Cl / NH₄NO₃` Battery (`Documented — secondary, edition check needed`):** A Wikimedia-digitized edition of James Napier’s *A Manual of Electro-Metallurgy* describes *"de Moleyns' battery"* as structurally `"exactly similar to that of Mr. Grove, but is excited differently"`: outer **zinc** cell with a **saturated solution of muriate of ammonia (`NH₄Cl`)** and inner **porous pot** containing **platinum** with **`1 lb` of nitrate of ammonia (`NH₄NO₃`) dissolved in `1 pint` of water** *(note: absent from the 1852 edition's battery chapter; exact edition/page in the Wikimedia scan remains to be confirmed)*.
    - **Ozone & Spongy Platinum (`Documented — *American Journal of Science* / Archive.org`):** Following Schönbein’s ozone reports, De Moleyns published experiments showing electrolytic ozone ("odorous substance") generation depended on electrolyte composition and catalytic positive-electrode surfaces such as **spongy platinum**.
- **1841 Surname Change, Cheltenham Residence & Birthplace Audit (`Documented — primary patent rolls & History of Parliament`):**
  - On **16 February 1841**, he and his wider family legally assumed/resumed the ancient surname **de Moleyns** by **royal licence** at the instance of his cousin, the 3rd Baron Ventry (*History of Parliament*).
  - His August 1841 British patent grant identifies him formally as ***"Frederick de Moleyns, of Cheltenham, gentleman."*** (*The Civil Engineer and Architect’s Journal*, 1841).
  - **Birthplace Discrepancy Audit (`Discrepancy / secondary error`):** A July 2007 inquiry in the Cheltenham Local History Society newsletter (`cheltlocalhistory.org.uk`) repeats a rumor that he was *"born in Cheltenham around 1810"*; *History of Parliament* and DIB establish his birth on **29 June 1804** (County Kerry, per DIB).
- **Later Financial Ruin & Death (`1854`, `Documented — court & biographical records`):**
  - Dogged by mounting debts in later life, he was prosecuted at the City of London Police Court in early 1854 for allegedly forging a power-of-attorney signature to defraud the Bank of England of £1,500; maintaining his innocence but unable to afford legal defense, he was remanded to **Newgate Prison**, where he died suddenly a week later on **17 March 1854** (aged 49; *History of Parliament*, Wikipedia).

### 2. British Patent No. 9053 (`21 August 1841`) — Technical Specification & Registry Audit

- **Exact Patent Title & Sealing Date (`Documented — primary`):**
  - **Sealed:** **21 August 1841** (*The Civil Engineer and Architect’s Journal*, Vol. 4, 1841; *1911 Encyclopædia Britannica*, `"Lighting"`; F. L. Pope, 1889; Bennet Woodcroft indices).
  - **Full Grant Title vs. Short Paraphrase:** Contemporary patent reporting (*CEAJ*, 1841) gives *"Certain improvements in the production or development of electricity, and the application of electricity for the obtainment of illumination and motion"*; biographical summaries (*History of Parliament*, Wikipedia) quote the shorter paraphrase *"for the production of electricity and its applications for illumination and motion."*
- **Patent-Number & Attribution Discrepancy Audit (`Discrepancy / secondary error — must flag in UI Ledger`):**
  - **Canonical Patent Number:** **British Patent No. 9053** (`21 August 1841`). Confirmed by Bennet Woodcroft’s indices, F. L. Pope (*Evolution of the Electric Incandescent Lamp*, 1889), J. A. Fleming (*1911 Britannica*, `"Lighting"`), German patent/lighting chronologies (`streetlight-hamburg.de`), `constable.blog` (`GB 9.053`), and `hist-demoleyns-1841` in `src/data/sources.ts`.
  - **Misattributed Patent Numbers:** Secondary web articles frequently cite **`8905`** / **`29 March 1841`** (actually **Alexander Parkes’s** first patent for the electro-deposition of works of art while working under **George and Henry Elkington** in Birmingham) or **`8978`** (secondary registry error repeated on Trademarkia/secondary digests). The in-game ledger must lock **`BP 9053 (21 Aug 1841)`** and explicitly annotate `8905` / `8978` as misattributions.
  - **1852 Stop-Cock Pipe Misattribution Guard:** Schroeder (*History of Electric Light*, 1923) and Howell & Schroeder (1927) assign the *"metal cap fitted with a pipe containing a stop-cock"* to **M. J. Roberts’ 1852** graphite-rod lamp, **not** De Moleyns’ 1841 BP 9053—do **not** graft Roberts’ 1852 stop-cock geometry onto De Moleyns’ globe.
  - **1845 Carbon-Pencil & Disc Note (`Discrepancy / secondary reference`):** *The Illuminating Engineer* (archived on `lamptech.co.uk`) separately credits *"De Moleyns of Cheltenham in 1845"* with an early glow lamp using `"a bad contact between carbon pencils and discs"` alongside his 1841 platinum-wire patent; no primary 1845 British patent supports this (`1845` corresponds to Starr/King `BP 10,919`), so treat `1845` as an unverified secondary confusion unless a primary 1845 notice is located.
- **Incandescent Lamp Construction (`Documented — patent abstracts, Schroeder 1923, Pope 1889, 159 U.S. 465`):**
  - **Glass Vessel & Evacuation:** A **spherical glass globe** from which air was exhausted *"as far as possible"* with contemporary hand/piston air pumps (Schroeder, 1923) to retard oxidation of the carbon and metal. *(Quantitative vacuum pressures in the simulation are tagged `Reconstructed assumption / Simulated`, not documented primary figures.)*
  - **Upper Charcoal Feed Tube:** Mounted in the upper portion of the spherical globe was a vertical **glass tube** filled with **finely pulverized boxwood charcoal** (or **plumbago / graphite**).
  - **Opposing Platinum Coils / Spirals:** One **platinum wire** descended through the charcoal-filled tube and terminated in a **coil/spiral** inside the globe; a second **platinum wire** rose from the bottom and terminated in a **second coil/spiral** positioned close to, without quite touching, the first.
  - **Powder-Bridge Operation:** Finely pulverized charcoal sifted downward by gravity from the tube orifice to bridge and coat the gap between the two platinum coils. Passing voltaic current across the leads heated both the platinum spirals and the bridging charcoal grains to bright incandescence.
- **Downstream Legal Citation (`Documented — primary U.S. Supreme Court record`):**
  - In ***Consolidated Electric Light Co. v. McKeesport Light Co.*** (*"The Incandescent Lamp Patent"*, **159 U.S. 465, p. 476**, decided **1895**), the U.S. Supreme Court mentioned De Moleyns’ 1841 English patent in passing as an earlier example of carbon use in electric lighting (the decision itself invalidated Sawyer–Man’s claims as too broad and indefinite, expressly stating that priority of invention need not be decided):
    > *"So also, in the English patent of 1841 to De Moleyns, 'a finely pulverized boxwood charcoal or plumbago' was used for an incandescent electric lamp."*
- **Why It Remained Non-Commercial (`Curatorial interpretation / Historians’ inference`):**
  - Loose powdered charcoal scattered and rapidly **blackened the inner wall of the spherical globe** (Schroeder, 1923); hand air pumps left sufficient residual air to oxidize carbon; platinum leads were costly; and zinc/acid/ammonia-salt primary batteries made sustained illumination prohibitively expensive.

### 3. Precursor Context Comparison (`1802–1879`)

| Pioneer / Milestone | Date | Supply | Emitter & Enclosure | Documented Status & Role in Tree |
| :--- | :--- | :--- | :--- | :--- |
| **Humphry Davy** (`davy-1802`) | 1802 | `200` Cu/Ag–Zn trough pairs | Thin platinum slip, **open air** | **Documented (primary)** · Thermal glow & fusion demonstration |
| **James Bowman Lindsay** (`lindsay-1835`) | July–Oct 1835 *(lectures 1836–37)* | Small `"common chest"` model (`1 in` plates reported 1847) | Unspecified emitter; burned in **air or *"glass tube without air"*** | **Documented (primary)** · First reading-grade constant electric light (`6–18 in`) |
| **Marcellin Jobard** *(Brussels, unbuilt)* | 1838 | Editorial proposal | Proposed **carbon rod/wire in vacuum** for mines (*Le Courrier Belge*) | **Documented (journal)** · Conceptual proposal only |
| **De la Rue Legend / W. R. Grove** (`delarue-1840`) | c. 1840 *(Grove pub. Dec 1845)* | `CuSO₄` cells (1836–37 context) / 2–3 Grove cells | Tight **platinum helix** in luted cap vessel / legend evacuated tube | **Legend (`delarue-1840`)** + **Documented (`Grove 1845`)** · Outgoing edge to `1841` tagged `Conceptual lineage` |
| **Frederick de Moleyns** (`demoleyns-1841`, **BP 9053**) | **21 Aug 1841** | Voltaic battery (1836 silk/bladder cell & Napier `NH₄Cl / NH₄NO₃` Grove variant) | **Pulverized boxwood charcoal / plumbago** fed between **two platinum coils** in **evacuated spherical globe** | **Documented (primary patent)** · **First granted incandescent lamp patent** |
| **John Wellington Starr** *(via J. W. King, unbuilt)* | Nov 1845 *(BP 10,919)* | Voltaic battery | Thin **carbon rod/lamina** in **Torricellian mercury vacuum** above barometer column | **Documented (patent)** · Improved solid carbon & mercury-column vacuum |
| **Joseph Wilson Swan** (`swan-1878`, unbuilt) | Dec 1878 – Feb 1879 | Dynamo / battery | Carbonized cotton/parchment filament in Sprengel-evacuated bulb | **Documented (primary)** · UK precursor directly downstream of `demoleyns-1841` |

### 4. Resolved Cartography, Partially Resolved Chemistry & Remaining Archival Gaps

Deep web searches on **9 December 2026** resolved the Phase 0 Cheltenham cartographic sources and recovered Napier’s de Moleyns battery electrolyte, leaving narrow **physical-archive-only** gaps that cannot be resolved from digitized web indexes alone:

1. **Cheltenham Cartographic Survey — Resolved Map Corpus (`Documented — Gloucestershire Archives`):**
   - **Pre-1841 Regency Plan:** **H. S. Merrett’s *Map of Cheltenham* (surveyed 1834, revised edition 1839)**, engraved by James Neele & Co., **scale `1:3,960`** (16 in/mile; ~63.5 × 97.5 cm). Distinguishes built (hatched) vs. intended (outlined) structures, spa pump rooms, gas works, and terraces (`Gloucestershire Archives RO D.2025`; `British Library Maps 9.c.16`; `TNA PRO RAIL 1033/38`).
   - **Parcel-Scale Footprint Survey (`1:528`):** **The Cheltenham Old Town Survey (1855–1857)** by **Henry Dangerfield** for the Cheltenham Improvement Commissioners, **84 sheets + index map** (`44 ft to 1 in`, covering `1,100+ acres`, `~6,500 houses`), documenting bay windows, steps, archways, wells, troughs, coach houses, and gas works (**`Gloucestershire Archives CBR/B2/9/5/1`**).
   - **Online Georeferenced Viewer:** Overlaid interactively on **Know Your Place – Gloucestershire** (`https://maps.bristol.gov.uk/kyp/?edition=glos`), alongside *Pittville History Works* and Cheltenham Local History Society transcriptions.
   - **Civic Landmark (`Documented`):** **Cheltenham Mechanics’ Institute** was formed in **March 1834**, with **Albion Street** premises attested by **1843**.
   - **Remaining Residential Gap (`Archival gap — offline lookup`):** Online indexes for the *Cheltenham Annuaire* (`1837–1846`), *Pigot’s / Robson’s / Harper’s 1843* directories, *The London Gazette*, and `dib.ie` contain **no indexed 1841 Cheltenham street address** for De Moleyns. Exact street verification requires an offline check of the **1841 UK Census (`HO 107`, Cheltenham)** or Gloucestershire Archives parish rate books. Until verified, the 3D exterior townhouse dimensions use Merrett/Dangerfield Cheltenham Regency street proportions tagged **`Reconstructed assumption`**.
2. **Full Enrolled Specification of BP 9053 (`21 Feb 1842` enrollment window — Partially Resolved / Narrow `Archival gap`):**
   - **Resolved via Web Search:** *Phil. Mag.* Aug 1836 (`p. 120`) & Oct 1836 (`No. 54, pp. 283–286`) document his caoutchouc insulation and silk/bladder battery directly in primary texts; *American Journal of Science* confirms his catalytic **spongy platinum** / ozone experiments; Schroeder (1923) and Howell & Schroeder (1927) clear up the 1852 stop-cock attribution; and `constable.blog` / `streetlight-hamburg.de` corroborate `BP 9053`.
   - **Remaining Offline Specification & Edition Gaps (`Archival gap`):**
     - **Napier Edition Check:** The `NH₄Cl / NH₄NO₃` *"de Moleyns' battery"* excerpt surfaced on Wikimedia Commons does **not** appear in the 1852 edition's battery chapter; confirm exact Napier edition year and page before citing it as primary to 1841.
     - **Enrolled Specification (`~21 Feb 1842`):** No complete verbatim enrollment text or plate drawings of **BP 9053** are digitized on the open web. Before finalizing bespoke 3D motor/globe meshes, inspect physical/microfilm copies of the **TNA Patent Roll (`C 54`)**, Bennet Woodcroft’s printed specification, or 1842 runs of *The Repertory of Patent Inventions* / *London Journal of Arts* to lock:
       - Part 1 battery chemistry (metals, acids/salts, and whether `NH₄Cl / NH₄NO₃` or spongy platinum sat in the Part 1 battery or Part 2 globe);
       - exact Part 2 globe diameter, glass-neck seal geometry, and charcoal-tube aperture/valve detail (without using Roberts’ 1852 stop-cock);
       - Part 3 electromagnetic motor ("motion") mechanism for an optional background bench exhibit.

### 5. Verified Sources (`Candidate DEMOLEYNS_SOURCES` for `src/data/sources.ts`)

| Source ID | Author / Repository | Verified Scope & Status (Checked 9 Dec 2026) | Claims Supported |
| :--- | :--- | :--- | :--- |
| `hist-parliament-mullins` | *The History of Parliament* (`historyofparliamentonline.org` — Stephen Farrell, *Mullins, Frederick William*) | Verified via external peer check & search index | **29 June 1804** birth, **1826** marriage, Kerry MP (`1831–37`), O’Connell tactical support (1834) & absenteeism defeat (1837), **16 Feb 1841** royal licence, **17 March 1854** Newgate death |
| `dib-demoleyns` | *Dictionary of Irish Biography* (`dib.ie`) — *Mullins, Frederick William Beaufort* | Web-verified biographical entry *(birthplace & caoutchouc claims corroborated by Phil. Mag. 1836)* | County Kerry birthplace, 1836 RI sustaining-cell demo, *Phil. Mag.* Vol. 9 (`pp. 120, 222, 283`) citations, 1841 surname change |
| `mullins-philmag-1836-caoutchouc` | F. W. Mullins, *Phil. Mag.* Ser. 3, Vol. 9, No. 52 (Aug 1836), p. 120 *(plus Vol. 9, p. 222)* | Primary citation (`Phil. Mag.` Aug 1836 & DIB cross-ref) | **Primary source** for magneto-electrical machines and **caoutchouc (rubber) electrical insulation** in voltaic batteries |
| `mullins-philmag-1836` | F. W. Mullins, *"Observations on the construction of voltaic batteries; with a description of a battery exhibited at the Royal Institution"*, *Phil. Mag.* Ser. 3, Vol. 9, No. 54 (Oct 1836), pp. 283–286 | Web-verified citation (`T&F`, `ResearchGate`, `DIB`) | Primary Oct 1836 *Phil. Mag.* silk/pig’s-bladder battery paper; pair in notes with his Jan 1837 magnetoelectric paper (*Vol. 10, No. 58*, pp. 12–13) |
| `napier-electrometallurgy-battery` | James Napier, *A Manual of Electro-Metallurgy* (later edition digitized via `wikimedia.org`) | Verbatim snippet indexed (`not in 1852 ed.` — exact edition/page check pending) | Secondary recipe for *"de Moleyns' battery"*: saturated `NH₄Cl` (`muriate of ammonia`) on zinc + `1 lb NH₄NO₃ / 1 pint water` in porous platinum cell |
| `ajs-demoleyns-ozone` | *The American Journal of Science* (digitized via `archive.org`) | Web-verified archive entry *(secondary check pending)* | De Moleyns’ 1840s ozone & electrolysis experiments demonstrating catalytic role of **spongy platinum** |
| `ceaj-1841-patent` | *The Civil Engineer and Architect’s Journal* (Vol. 4, 1841, via `usmodernist.org`) | Web-verified patent grant entry | Exact sealing date (**21 August 1841**), Cheltenham residence (*"of Cheltenham, gentleman"*), and long grant title of **BP 9053** |
| `hist-demoleyns-1841` *(existing)* | Encyclopædia Britannica (`britannica.com/technology/incandescent-lamp`) | Existing entry in `src/data/sources.ts:1089` | Update notes with **21 August 1841** sealing date and **boxwood charcoal / plumbago** specification |
| `schroeder-1923-history` | Henry Schroeder, *History of Electric Light* (Smithsonian Misc. Coll. 76(2), 1923, Gutenberg) & Howell/Schroeder (1927) | Web-verified Gutenberg text | Spherical glass globe, upper vertical charcoal tube, opposing platinum coils, *"as far as possible"* hand-pump evacuation; isolates 1852 stop-cock to M. J. Roberts |
| `pope-1889-incandescent` | F. L. Pope, *Evolution of the Electric Incandescent Lamp* (1889, Internet Archive) | Previously verified HTTP 200 (`PLAN-1840`) | Standard pre-1905 incandescent lineage starting enclosed vacuum-lamp patents at **De Moleyns (BP 9053, 1841)** |
| `eb1911-lighting` | J. A. Fleming et al., *1911 Encyclopædia Britannica*, `"Lighting"` (Wikisource) | Previously verified HTTP 200 (`PLAN-1840`) | Confirms 1841 **F. de Moleyns** patent priority alongside Grove |
| `us-159-465-mckeesport` | *Consolidated Electric Light Co. v. McKeesport Light Co.*, **159 U.S. 465, p. 476** (1895, `justia.com`) | Web-verified U.S. Supreme Court text | Passing citation (`p. 476`) quoting De Moleyns’ 1841 English patent: *"a finely pulverized boxwood charcoal or plumbago"* (ruling turned on Sawyer–Man indefiniteness) |
| `glos-cheltenham-maps` | Merrett (1834/1839, `1:3,960`, `RO D.2025`) & Dangerfield *Old Town Survey* (1855–57, `1:528`, **`CBR/B2/9/5/1`**) via **Know Your Place Gloucestershire** | Web-verified archive refs (`gloucestershire.gov.uk`, `history.ac.uk`, `maps.bristol.gov.uk/kyp/?edition=glos`) | Phase 0 Cheltenham Regency street & building footprint baseline (`Reconstructed assumption` until 1841 Census `HO 107` house number is verified) |

---

## Target Architecture & Graph Invariants

### 1. Tech-Tree Graph Invariant (`src/data/tech-tree.ts` & `src/lib/tech-tree.ts`)
- Before implementation, `demoleyns-1841` (`col: 1, row: 2.05`) had `buildState: 'not-built'`, `prerequisites: ['delarue-1840']` (`Conceptual lineage`), and sits upstream of `swan-1878` (`1878–79`) → `copper-leads-1879` → `edison-1879`.
- **CRITICAL (`src/lib/tech-tree.ts:112`):** `collectGatingAncestors` currently walks past `demoleyns-1841` only because `buildState === 'not-built'`. Once `demoleyns-1841` is promoted to `buildState: 'built-era'`, **setting `optionalResearch: true` is mandatory** (matching `arc-1809`, `lindsay-1835`, and `delarue-1840`). Without `optionalResearch: true`, `edison-1879` would suddenly require completing `1841` before entering Menlo Park, breaking `davy-1802 → edison-1879` campaign progression and failing `src/lib/tech-tree.test.ts`.
- Keep the existing `prerequisiteLabels: { 'delarue-1840': 'Conceptual lineage' }` edge and `demoleyns-powder` schematic identity (`TechNodeIcon.tsx`), upgrading `TechNodeIcon.tsx` / `BulbSilhouette.tsx` so researched status lights the charcoal-bridged platinum coils inside the spherical globe.

### 2. Full-Scale Campus Layout (`src/components/light-explorer/scene/demoleyns/`)
- Build on the project’s standard **`CampusCanvas` (`1 unit = 1 metre`)** walking architecture (matching `lindsay` and `delarue`):
  - **Street & Threshold:** 1841 Cheltenham terrace frontage (provisional Regency stucco townhouse proportions drawn from **Merrett 1834/39 (`1:3,960`)** and **Dangerfield’s 1855–57 Old Town Survey (`CBR/B2/9/5/1`, `1:528`)**, tagged `Reconstructed assumption` until offline `1841 Census HO 107` parcel verification) → entrance passage → private experimental workshop room.
  - **Workshop Layout:** Battery & insulation prep bench (south wall), vacuum & spherical-globe test rig (center bench), Patent & Prior-Art Ledger desk (north bay), and walk-out exit to Cheltenham street.

---

## Period Props, Physics & Numerical Standards

### Explicit Anachronism Guardrails
| Element | Historical Rule for 1841 Scene |
| :--- | :--- |
| **No 1843 Rheostat** | Wheatstone introduced and named the rheostat in **1843** (*Phil. Trans.* 1843). Step battery voltage/current using **series brass bridge bars (`4 / 8 / 12` cells)** only. |
| **No `"Filament"` Terminology** | Avoid calling De Moleyns’ powdered charcoal or platinum spirals a `"filament"`—a term associated with Edison’s later 1879 carbon-thread lamps (Schroeder, 1923). Label parts as **`"powdered boxwood charcoal"`**, **`"plumbago"`**, **`"platinum spirals / coils"`**, and **`"carbon bridge"`**. |
| **No 1852 Roberts Stop-Cock** | Schroeder (1923) and Howell & Schroeder (1927) assign the *"pipe containing a stop-cock"* cap to **M. J. Roberts (1852)**, not De Moleyns (`1841`). Keep globe seal hardware generic/simple glass-and-cement necking until BP 9053 Plate inspection. |
| **Rubber Insulation (`caoutchouc`)** | Highlight Mullins’s documented **August 1836** (*Phil. Mag.* p. 120) advocacy of **unvulcanized caoutchouc / India-rubber** wire wrapping (noting Charles Goodyear / Thomas Hancock vulcanization patents followed in 1843–44). |
| **Bench Thermometer Scale (`°F`)** | Physical workbench dial reads in **`°F`** (pre-Kelvin era), while the **`Simulated`** telemetry overlay shows **`K` (`°F`)** for cross-era comparison. |

### Calibrated Simulation Benchmarks (`Simulated / Reconstructed assumption`)
- **Thermal Window (Unified with `delarue-1840`):**
  - **Incandescent glow band:** **`1750–1980 K` (`2690–3104 °F`)** (dull cherry-red onset around `~1100–1300 K`; bright white-yellow carbon/platinum incandescence `≥ 1800 K`).
  - **Milestone target:** Sustain **`≥ 1800 K` (`≥ 2780 °F`)** steady incandescence across the charcoal bridge for **10 seconds** without melting the platinum spirals or allowing total soot blackout.
  - **Platinum fusion ceiling:** **`2041 K` (`3214 °F`)** (over-driving cells fuses the platinum coils).
- **Vacuum & Seal Physics (`Reconstructed assumption / Simulated`):**
  - *Source boundary:* Schroeder (1923) states only that contemporary hand air pumps exhausted air *"as far as possible"*; exact `mmHg` figures below are modeled simulation constants rather than documented 1841 measurements.
  - **Open air (`760 mmHg`):** Rapid oxidation consumes powdered charcoal in seconds with heavy smoke/failure.
  - **Hand/piston air pump (`~0.5 mmHg` floor → `~8 mmHg` seal creep, `Reconstructed assumption`):** Sustains glow noticeably longer, yet residual oxygen and hot carbon vapor progressively coat the inner spherical globe with **carbon soot** (reducing transmitted `lm` over time until the globe is cleaned/re-charged).
  - **Powder-Feed Stability:** Charcoal hopper valve controls powder flow (`off` = open circuit / platinum coil contact only; `trickle` = steady high-resistance incandescent bridge; `flood` = short-circuit drop & heavy soot burst).

---

## Visitor Loop & Working Stations

1. **Arrival · Cheltenham Frontage & Threshold:**
   - Walk across the Regency street into the 1841 workshop. Opening plaque introduces **Frederick William Mullins → de Moleyns (`1804–1854`)**, his **1836 Royal Institution / *Phil. Mag.* battery & caoutchouc work**, and **British Patent No. 9053 (`21 August 1841`)**.
2. **Station 1 · Sustaining Voltaic Battery & Rubber-Insulated Leads (`1836–1841`):**
   - Assemble cells using Mullins’s documented **1836 silk / pig’s-bladder porous-membrane cell** (with optional secondary toggle for Napier’s **Grove-variant `NH₄Cl / NH₄NO₃` cell**), wrap/seat **caoutchouc-insulated copper leads** (*Phil. Mag.* Aug 1836, p. 120), and link **`4`, `8`, or `12` cells in series** via brass bridge bars (Cutaway & X-Ray views inspect internal porous partitions).
3. **Station 2 · Spherical Globe, Platinum Spirals & Piston Air-Pump:**
   - Inspect the **spherical glass globe**, fit the **lower and upper platinum coils**, load the upper vertical glass tube with either **pulverized boxwood charcoal** or **plumbago**, and pump the globe down on the mechanical piston pump.
4. **Station 3 · Gravity-Feed Ignition, Soot Blackening & Incandescence Trial:**
   - Open the charcoal feed valve to bridge the platinum spirals, close the circuit switch, and watch the **`°F` bench dial** and inner glass clarity:
     - Compare **open air vs. evacuated globe** and **boxwood charcoal vs. plumbago**.
     - Observe **progressive glass-wall soot blackening** and **charcoal-tube depletion**.
     - Hold steady **`≥ 1800 K` (`≥ 2780 °F`)** incandescence for 10 s to record the patent test and unlock **`demoleyns-patent-glow`**.
5. **Station 4 · Patent Ledger (`BP 9053`) & Prior-Art Audit:**
   - Review the **21 August 1841** patent record, the **`9053` vs. `8905 (Parkes/Elkington) / 8978`** numbering audit, the **29 June 1804 vs. 1810 Cheltenham birthplace** audit, the **1852 Roberts stop-cock** / **1845 carbon-pencil** discrepancy notes, the **1895 U.S. Supreme Court (*McKeesport*, 159 U.S. 465, p. 476)** passing citation, and side-by-side comparison showing why enclosed solid-filament vacuum lamps waited for **Sprengel’s mercury pump (`1865`)** and **Swan / Edison (`1878–79`)**.

---

## Code Touchpoints

- **Data & Source Registry:**
  - `src/data/demoleyns-era.ts` *(new)*: `DEMOLEYNS_SOURCES`, `DEMOLEYNS_EVIDENCE` (tagged `Documented (primary)`, `Discrepancy`, `Archival gap`, `Simulated`, `Curatorial`), battery presets (`1836 silk/bladder` & `NH₄Cl / NH₄NO₃` Grove variant) & charcoal presets (`boxwood` vs. `plumbago`), vacuum/blackening constants, and thermal limits (`1750–1980 K`, `1800 K`, `2041 K`).
  - `src/data/sources.ts`: register `DEMOLEYNS_SOURCES` and refine `hist-demoleyns-1841`.
  - `src/data/eras.ts`: register `demoleyns-1841` (`year: 1841`, `period: '1841'`).
  - `src/data/tech-tree.ts`: promote `demoleyns-1841` to `buildState: 'built-era'`, `eraId: 'demoleyns-1841'`, **`optionalResearch: true`**, preserving `prerequisites: ['delarue-1840']` (`Conceptual lineage`).
- **Store, Routing & Gateway:**
  - `src/lib/store/types.ts` (`EraId`, `AppView`), `src/lib/store/slices/shell.ts`, `src/components/light-explorer/gateway/workshops.ts`, `BulbSilhouette.tsx`, `TechNodeIcon.tsx`, `TimelineGateway.tsx`, `LightExplorerApp.tsx`.
- **Achievements, Milestones & SEO:**
  - `src/lib/achievements.ts` (`demoleyns-patent-glow`), `src/lib/lab-milestones.ts`, `AchievementCabinet.tsx`, `CoachMarks.tsx`, `SemanticLayer.tsx`.
- **Scene & Simulation (`src/components/light-explorer/scene/demoleyns/`):**
  - `demoleyns-layout.ts`, `demoleyns-simulation.ts` (pure reducer: cell count, air vs. vacuum pressure creep, boxwood vs. plumbago resistance, powder feed rate, soot opacity accumulation, `1750–1980 K` / `1800 K` / `2041 K` thermal rules), `DeMoleynsCampus.tsx`, `DeMoleynsGlobeRig.tsx`, `DeMoleynsBattery.tsx`, `DeMoleynsPump.tsx`, `DeMoleynsHud.tsx`, `demoleyns.test.ts`.
- **Existing Tests Requiring Planned Update:**
  - `src/lib/tech-tree.test.ts`: update `demoleyns-1841` assertion from `'not-built'` to `'available'` (after `delarue-1840` or under Free Roam) while verifying `davy-1802 → edison-1879` remains unblocked (`optionalResearch: true`).

---

## Verification Plan

1. **Offline Archive Check (Optional Before Meshing):** If tightening `Reconstructed assumption` props, inspect **TNA Patent Roll (`C 54`) / 1842 *Repertory of Patent Inventions*** for the full verbatim enrolled text/plates of **BP 9053** (`Part 1` exact acid addition, `Part 2` globe dimensions/valve, `Part 3` motor) and **1841 UK Census (`HO 107`)** at Gloucestershire Archives for De Moleyns’ exact Cheltenham street address.
2. **Simulation & Graph Unit Tests:**
   - `demoleyns.test.ts`: test `4/8/12` cell switching (no rheostat), `0.5 → 8 mmHg` pump-leak curve, open-air vs. vacuum charcoal oxidation, progressive glass soot blackening, powder-feed states (`off / trickle / flood`), and `≥ 1800 K` / `2041 K` thresholds.
   - `tech-tree.test.ts`: verify `delarue-1840 → demoleyns-1841` unlocking, `optionalResearch: true` non-gating on `edison-1879`, and `DEMOLEYNS_SOURCES` resolution in `SOURCE_MAP`.
3. **Build & Static Checks:** `npm run test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
4. **Interactive Walkthrough:** Enter `1841` from both the Tech Tree and Timeline Carousel, assemble the silk/bladder battery & rubber-insulated leads, load boxwood charcoal vs. plumbago, compare open-air burnout against piston-pumped vacuum, verify glass soot blackening and `°F` dial behavior, sustain `≥ 1800 K` to unlock the milestone, inspect the `BP 9053` vs. `8905 / 8978` and *159 U.S. 465* audit ledger, and walk back out to Cheltenham street across desktop and mobile viewports.
