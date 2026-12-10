# Heinrich Geissler & Julius Plücker’s Low-Pressure Discharge Tubes (1855–1859, Bonn) — Research & Implementation Plan

**Status:** Playable in the timeline and tech tree. Both Bonn venues share the tube and research notebook. See [Phase 0 findings](#phase-0-findings-used-for-implementation--10-december-2026) for the archival evidence and remaining gaps.\
**Verification:** The production walkthrough recorded hydrogen at 0.75 mmHg and mercury at 0.24 mmHg, unlocked `geissler-discharge-1858` and reopened the saved notebook. A phone-sized browser entered through the campaign tree, tested a cracked seal and used the palace street sign to return to the workshop.\
**Tech-Tree Slot:** `id: 'geissler-1850s'` · `col: 1, row: 2.95` · `branch: 'discharge'` · `yearLabel: '1850s–60s'`\
**Research & Citation Audit Date:** 10 December 2026 *(incorporating web-verified external review ledger A1–A18)*

---

## Goal & Scope

Implement playable third-person 3D support for the existing tech-tree milestone **`geissler-1850s`** (**Geissler Low-Pressure Discharge Tubes**, `1850s–60s`, `discharge` branch, `col: 1, row: 2.95`) in `src/data/tech-tree.ts`.

Whereas earlier playable precursor chapters (`davy-1802`, `lindsay-1835`, `delarue-1840`, `demoleyns-1841`) follow thermal incandescence, **Heinrich Geissler** (1814–1879) and **Julius Plücker** (1801–1868) in **Bonn (1855–1859)** open the **Gas & Arc Discharge** branch of electric lighting. By combining Geissler’s **Torricellian mercury displacement vacuum pump** (the first pump to push rarefied-gas vessels below `1 Torr`) and **sealed glass tubes with fused platinum leads** with **Bunsen (1841) / Grove (1839) cells** and **Ruhmkorff’s improved induction coil (patented 1851)**, they transformed brief high-pressure sparks into sustained, vividly colored low-pressure luminous discharges—laying the direct foundation for gas spectroscopy, cathode-ray physics, mercury-vapor lamps (1901), neon signage (1910), and fluorescent tubes (1938–39).

Mirroring the dual-venue third-person camera and walking architecture of **`delarue-1840`** (`CampusCanvas` + `WorkshopWalk`, `1 unit = 1 metre`, no compressed single-room mockups), `geissler-1850s` pairs **two full-scale historical Bonn venues**:
1. **Setting 1 · Heinrich Geissler’s Instrument Workshop *(Poppelsdorf / Bonn, c. 1855–1858)*:** Glassblowing & fused platinum-lead inspection bench, plus Geissler’s **Torricellian mercury displacement vacuum pump** (`c. 1855`, shown `1857–58`) and period gas-fill manifold.
2. **Setting 2 · University of Bonn *Physikalisches Kabinett* *(*Kurfürstliches Schloss · Mittelbau*, under Julius Plücker, 1858–1859)*:** Shuttered optical cabinet hosting the **Bunsen/Grove battery bank**, **Ruhmkorff induction coil (1851)** with **Wagner hammer interrupter (1836)**, **Plücker capillary spectroscope**, **horseshoe electromagnet deflection bench**, **green glass-wall fluorescence** observation, and the **Bonn Research & Evidence Ledger**.

---

## Historical Grounding & Evidence Discipline

Following [PLAN-1802-DAVY-PLATINUM.md](../1802-davy-platinum/PLAN-1802-DAVY-PLATINUM.md), [PLAN-1808-DAVY-CARBON-ARC.md](../1808-davy-carbon-arc/PLAN-1808-DAVY-CARBON-ARC.md), [PLAN-1835-LINDSAY-CONSTANT-LIGHT.md](../1835-lindsay-constant-light/PLAN-1835-LINDSAY-CONSTANT-LIGHT.md), [PLAN-1840-DELARUE-PLATINUM-COIL.md](../1840-delarue-platinum-coil/PLAN-1840-DELARUE-PLATINUM-COIL.md), and [PLAN-1841-DEMOLEYNS-INCANDESCENT-PATENT .md](../1841-demoleyns-incandescent-patent/PLAN-1841-DEMOLEYNS-INCANDESCENT-PATENT%20.md), every claim in the UI, ledger, and simulation must be tagged explicitly as **Documented (primary)**, **Documented (secondary)**, **Discrepancy / variant**, **Archival gap**, **Reconstructed assumption**, **Curatorial / Modern Estimate**, **Curatorial / Modern Physics**, or **Simulated**.

### 1. Biographical & Chronological Anchor (`1852–1868`, `Documented — primary & authoritative scholarly sources`)

- **Heinrich Geissler (`26 May 1814 – 24 January 1879`; `1815` birth-year variant in *Britannica*):**
  - Born in Igelshieb, Thuringia; settled in the Bonn / Poppelsdorf area **c. 1852–1854** (`1852` in *Dictionary of Scientific Biography*, *Physik Journal* 2014, and Geisslerhaus Museum; `1854` in *Britannica* for establishing his workshop), initially working as a maker of chemical and physical instruments *"zu Poppelsdorf bei Bonn"*.
  - At the **1855 Paris *Exposition Universelle***, Geissler received a **first-class medal (*"Medaille 1. Klasse"*)** for precision thermometers, barometers, and vaporimeters (*Physik Journal* 13 (2014) Nr. 5, Falk Müller & Günter Dörfel; *Chemistry World* describes the award as silver — do **not** label it a gold medal).
  - Around **1855**, Geissler devised his **Torricellian mercury displacement vacuum pump** (*Quecksilberluftpumpe*), using a movable liquid-mercury column and ground-glass stopcocks to achieve pressures **below `1 Torr`** for the first time (*"erstmals Drücke unterhalb von einem Torr"*, *Physik Journal* 2014; surpassing Faraday’s `~1 Torr` mechanical-pump ceiling of 1838).
  - In **1857**, Geissler demonstrated a roughly **`40 cm` sealed glass tube with fused platinum wires** inside the university’s *Physikalisches Kabinett* and presented his new mercury pump that year (*Physik Journal* 2014; *DSB*).
  - At the **33rd *Versammlung deutscher Naturforscher und Ärzte*** in **Bonn (`18–24 September 1857`)**, **Julius Plücker** and his assistant **Theodor Meyer** presented the work (*Physik Journal* 2014; Nägeli report, *Botanische Zeitung* 1857 for congress dates). The mercury pump reached a wider public in **1858** and was later demonstrated at **Giessen in 1864** (*DSB*).
  - **Geissler & Co.** was formally established in Bonn in **1867** (Geisslerhaus Museum; exact street address remains an **`Archival gap`** — do **not** assert *Burgstraße 14* without primary verification). In **1868**, the Philosophical Faculty of the University of Bonn awarded Geissler an **honorary doctorate (*Dr. phil. h. c.*)** (*Physik Journal* 2014; *DSB*).
- **Julius Plücker (`16 July 1801 – 22 May 1868`; gravestone date `16 July`, secondary variant `16 June`):**
  - Returned to the University of Bonn in **1836** as **chair of mathematics**, and assumed the **chair of physics in 1847** (MacTutor; Royal Society obituary).
  - Between **1858 and 1859**, Plücker published his landmark series *"Ueber die Einwirkung des Magneten auf die elektrische Entladung in verdünnten Gasen"* and *"Fortgesetzte Beobachtungen über die elektrische Entladung in gasverdünnten Räumen"* in Poggendorff’s ***Annalen der Physik und Chemie***, **Vols. 103, 104, 105, and 107** (**no Vol. 106** exists in this paper series; confirmed by Felix Klein’s 1872 bibliography in *Bulletin des sciences mathématiques et astronomiques* 3).
  - Frederick Guthrie’s English translation (*"On the Action of the Magnet upon the Electrical Discharge in Rarefied Gases"*) appeared in ***Philosophical Magazine*** in **August 1858** (series 4, vol. 16, no. 105, pp. 119–135, confirmed in the digitized issue).
  - In correspondence with Michael Faraday (e.g., **9 January 1859**, `epsilon.ac.uk`), Plücker explicitly distinguished **"positive light"** (*positives Licht*) from **"negative light"** (*negatives Licht*) inside Geissler tubes.
  - Plücker’s **1866 Royal Society Copley Medal** citation honored his capillary spectral studies and his mathematical treatment of how magnetic fields shape rarefied-gas discharges: the **positive light** behaves like a flexible current-carrying wire deflected **perpendicular to the magnetic field** (current-element / Ampèrian deflection), while the **negative light** near the negative platinum electrode aligns into luminous arches along **Faraday’s magnetic lines of force** (*"magnetic curves"* / *"epipolic curves"* on the glass wall) (checked against *Annalen* vol. 103 and Guthrie’s translation).
- **Documented Electrode, Glass & Fluorescence Phenomena (`1857–1869`):**
  - **Fused Platinum Leads (`Documented — 1857`):** Matched thermal expansion allowed platinum wire leads to be fused directly through the glass ends of Geissler’s `~40 cm` tube (*Physik Journal* 2014). *Note:* The coloured sealing-glass collar (*Einschmelzglas*) remains unverified. A narrow glass sleeve around the negative platinum wire is **Documented (primary)** for the separate blackening experiment in *Annalen* vol. 105, §90.
  - **Green Glass-Wall Fluorescence (`Documented — 1857–1869`):** Contemporary accounts (Plücker 1858–59; Hittorf 1869, *Annalen* Vol. 136) report a striking **green fluorescence on the glass wall** near the negative electrode at low pressures, **without** attributing it to uranium glass.
  - **Uranium-Glass (*Uranglas*) Guardrail (`Unverified for 1855–59 — Excluded from Bench`):** Surviving museum uranium-glass Geissler novelty tubes date c. `1890–1910` (CMOG / Cincinnati Museum), and uranium-glass Ruhmkorff lamps date from the `1860s`. Accordingly, uranium-glass jacketed tubes are **omitted from the 1855–59 benches** and noted strictly as a post-1860s curatorial sidebar in the ledger.
  - **Platinum Sputtering / Wall Blackening (`Documented`):** Extended high-voltage discharges progressively volatilized/sputtered platinum from the negative electrode onto the surrounding inner glass wall, darkening the tube ends over time.

### 2. Historical Lineage & Precursor / Downstream Comparison (`1808–1939`)

| Milestone / Pioneer | Date | Apparatus / Breakthrough | Documented Status & Role in Tech Tree |
| :--- | :--- | :--- | :--- |
| **Humphry Davy** (`arc-1809`) | `1808–10` *(pub. 1812)* | `2,000`-pair voltaic trough striking a `4-in` open-air charcoal arc (`6–7 in` at `¼ in Hg`) | **Documented (primary)** · Upstream parent node of `geissler-1850s` in `src/data/tech-tree.ts` |
| **Nicholas Callan** *(Maynooth)* | `1836` | First induction coil with primary/secondary windings and mechanical breaker; **Wagner hammer interrupter (`1836`)** | **Documented (primary)** · Origin of the induction-coil lineage (ledger context) |
| **Michael Faraday** *(Royal Institution)* | `1838` | Glow discharge in rarefied air (`~1 Torr` piston-pump ceiling); dark interval near negative electrode *(later termed Faraday dark space)* | **Documented (primary)** · Establishes the `~1 Torr` pre-Geissler vacuum barrier |
| **W. R. Grove (`1839`) & R. Bunsen (`1841`)** | `1839` / `1841` | High-EMF nitric-acid primary cells (Pt–Zn and C–Zn) | **Documented (primary)** · Standard lab primary batteries powering 1850s induction coils |
| **A. P. Masson & L. Breguet (`1841`) / Masson (`1853`)** | `1841` / `1853` | Induction-coil apparatus (`1841`); high-tension electrical discharge through a **Torricellian barometer vacuum (`1853`)** | **Documented (primary / DSB)** · Direct experimental bridge to Geissler’s sealed vacuum tubes |
| **Heinrich Daniel Ruhmkorff** *(Paris)* | `patented 1851` | Improved silk/shellac-insulated induction coil generating reliable high-tension pulses *(Napoleon III prize date omitted: Britannica/Wikipedia `1858` vs. DSB `1864`)* | **Documented (primary)** · High-voltage excitation engine on Setting 2 bench |
| **Heinrich Geissler & Julius Plücker** (`geissler-1850s`) | **`1855–1859`** *(Bonn)* | **Torricellian mercury pump (`<1 Torr`)**, **`~40 cm` fused-platinum sealed tubes**, **Plücker capillary spectra**, **magnetic deflection** (*Annalen* Vols. `103–105, 107`) | **Documented (primary)** · Foundational playable milestone of the **Gas & Arc Discharge** branch |
| **Edmond Becquerel** *(Paris)* | `1859` *(variant `1857`)* | Phosphorescent/luminescent mineral coatings inside/around discharge tubes (*Recherches sur divers effets lumineux*) | **Documented (primary)** · Early phosphor-discharge precursor to fluorescent lighting (ledger context) |
| **Hermann Sprengel** *(London)* | `1865` | Continuous mercury-drop vacuum pump (`~10⁻³ mmHg`) | **Documented (primary)** · Post-1859 vacuum breakthrough (explicit anachronism boundary; never on 1855–59 bench) |
| **Johann Wilhelm Hittorf (`1869`) & Eugen Goldstein (`1876`)** | `1869` / `1876` | Hittorf (*Annalen* Vol. `136`, *Ueber die Elektricitätsleitung der Gase*); Goldstein coins ***Kathodenstrahlen*** (`1876`) | **Documented (primary)** · Direct Bonn-school descendants of Plücker’s negative-light glass glow |
| **Rayleigh, Ramsay & Travers** | `1894` / `1898` | Discovery of **argon (`1894`)** and **neon, krypton, xenon (`1898`)** | **Documented (primary)** · Hard chemistry boundary: noble gases never appear in 1855–59 tubes |
| **Peter Cooper Hewitt** (`mercury-1901`) | `1901` | Commercial low-pressure mercury-vapor arc lamp (`US 682,692`) | **Documented (primary)** · Direct downstream discharge node (`prerequisites: ['geissler-1850s', 'pearl-street-1882']`) |
| **Georges Claude** (`neon-1910`) | `3–18 Dec 1910` | Purified neon/argon discharge tubes unveiled at the Paris Motor Show | **Documented (primary)** · Downstream architectural/signage discharge node |
| **Fluorescent Tubes** (`fluorescent-1938`) | `Apr 1938` / `1939` | Offered for sale by GE (**April 1938**); public launch by GE & Westinghouse at the **1939 World’s Fairs** | **Documented (primary)** · Built downstream discharge era (`Nela Park`) |

---

## Dual-Venue Full-Scale Bonn Architecture & Open Archival Gaps

Per project architectural policy (`1 unit = 1 metre`, no single-room cutouts), `geissler-1850s` builds **both Bonn settings** inside `CampusCanvas` with a street portal and HUD venue switcher sharing unified tube, vacuum, and notebook state.

### Setting 1 · Heinrich Geissler’s Instrument Workshop (`geissler-workshop`, *Poppelsdorf / Bonn, c. 1855–1858*)

- **Historical Anchor (`Documented` + `Archival gap`):** Geissler settled in the Bonn/Poppelsdorf area `c. 1852–1854`, crafting scientific glassware *"zu Poppelsdorf bei Bonn"* before founding **Geissler & Co.** in Bonn in **1867** (Geisslerhaus Museum).
- **Open Archival Gaps (`Archival gap` / `Reconstructed assumption`):**
  - The **1856/57 directory** lists Geissler’s occupation and address at **Bonngasse 516**. The workshop floor plan and the address of the **1867 Geissler & Co.** premises remain archival gaps. [Printed directory, p. 86](https://files.genealogy.net/DES/Bonn%201856-57/Bonn-1856-095.jpg)
  - Workshop frontage width, bench placement, blowpipe hearth bay, and ceiling height are tagged **`Reconstructed assumption`** and modeled on mid-19th-century Rhineland town-house proportions.
- **Experiments Hosted in Setting 1:**
  - **Station 1 · Glassblowing & Fused-Platinum Seal Bench:** Inspect the `~40 cm` plain tube (`1857`) and narrow-waist Plücker capillary tube; toggle `Assembly / Cutaway / X-Ray` to compare thermal-expansion cracking of base-metal leads against Geissler’s fused platinum leads (with speculative *Einschmelzglas* collar/sleeve detail clearly tagged `Reconstructed assumption`).
  - **Station 2 · Torricellian Mercury Displacement Pump (`c. 1855 / shown 1857–58`) & Gas-Fill Manifold:** Manually raise/lower the mercury reservoir bulb and cycle the ground-glass stopcock to exhaust air below `1 Torr`, seal off the tube, and backfill one of five period gases (**Rarefied Air**, **Hydrogen $\text{H}_2$**, **Nitrogen $\text{N}_2$**, **Carbonic Acid $\text{CO}_2$**, or **Mercury Vapor $\text{Hg}$**).

### Setting 2 · University of Bonn *Physikalisches Kabinett* (`bonn-cabinet`, *Kurfürstliches Schloss · Mittelbau, 1858–1859*)

- **Historical Anchor (`Documented` + `Archival gap`):** Founded with the university in 1818 in one lecture hall and one room at **Poppelsdorfer Schloss**, the *Physikalisches Kabinett* moved in **1819** into the **central wing (*Mittelbau*) of the main university building (*Kurfürstliches Schloss*)**, with a further room on the **third floor** (University of Bonn collections record `universitaetssammlungen.de/sammlung/933`, search excerpt only; *Preußens Rhein-Universität*, Bd. 1). Julius Plücker held the physics chair there from **1847** until his death in **1868**.
- **Open Archival Gaps (`Archival gap` / `Reconstructed assumption`):**
  - The collection history describes the **1819** *Mittelbau* relocation and third-floor room allocation. The available plans leave the **1858–1859 room position, ceiling profile, window spacing, and bench layout** unresolved. Those features carry the **`Reconstructed assumption`** tag.
  - Baroque exterior facade threshold proportions draw from the surviving *Kurfürstliches Schloss* central wing, with an interactive **wooden window shutter toggle** so visitors can darken the cabinet to observe delicate gas glows, striations, and green glass-wall fluorescence.
- **Experiments Hosted in Setting 2:**
  - **Station 3 · Bunsen (`1841`) / Grove (`1839`) Cell Bank & Ruhmkorff Induction Coil (`patented 1851`):** Wire `2`, `4`, or `6` series cells via brass binding posts to energize the Ruhmkorff coil and vibrating **Wagner hammer interrupter (`1836`)**, watching discharge behavior transform as pressure drops below `1 Torr`.
  - **Station 4 · Capillary Spectroscope, Horseshoe Electromagnet & Green Glass-Wall Fluorescence Bench:** Inspect characteristic emission lines across all five period gases, apply Plücker’s horseshoe electromagnet (showing perpendicular current-element deflection of the **positive light** and magnetic-curve arching of the **negative light** + shifting green wall glow), and monitor progressive platinum sputtering blackening.
  - **Station 5 · Bonn Research Ledger & Discharge Lineage Audit:** Inspect primary *Annalen* (`Vols. 103–105, 107`) & Faraday correspondence notes, archival gap disclosures, anachronism boundaries (1860s–1910 uranium glass; 1865 Sprengel pump; 1894–98 noble gases), and the forward discharge timeline to 1938–39 fluorescent lighting.

### Phase 0 Archival Verification Checklist (Required Before 3D Meshing)

1. **ULB Bonn Address Books:** Check ULB Bonn digital collections for the ***Bonner Kalender und Adreß-Buch*** (catalogued from `1863`, preceding the `1865–67` *Bonner Adress-Buch*) and determine whether any earlier **1850s volumes** survive for Geissler’s workshop street number.
2. **University of Bonn *Mittelbau* Building Plans:** Inspect architectural floor plans of the *Kurfürstliches Schloss* central wing (*Mittelbau*), including the **1819 cabinet layout** and third-floor room allocation, to ground Setting 2’s room envelope and replace `Reconstructed assumption` spans.
3. ***Universitätsarchiv Bonn*:** Query mid-19th-century *Physikalisches Kabinett* apparatus inventories and Julius Plücker correspondence for bench fixtures and Theodor Meyer’s 1857–58 assistantship records.
4. **Geisslerhaus Museum (Neuhaus am Rennweg):** Consult firm records regarding Geissler’s early Bonn/Poppelsdorf workshop and the **1867 founding of Geissler & Co.**
5. **Primary Full-Text Verification (`Annalen` & `Phil. Mag.`):** Inspect full digitized scans of ***Annalen der Physik*** **Vols. 103, 104, 105, and 107** (locking exact positive-light vs. negative-light magnetic deflection geometry and confirming whether *Einschmelzglas* or glass lead-in sleeves appear in 1858 text) and confirm exact pagination (`Ser. 4, Vol. 16, pp. 119–135`) on Frederick Guthrie’s **August 1858 *Philosophical Magazine*** translation.

---

### Phase 0 findings used for implementation · 10 December 2026

- **Bonn directory.** Page 86, right column, in the surviving *Adressbuch Bonn 1856/57* lists “Geisseler, Heinr., chemischer Instrumentenmacher und Mechanicus, Bonngasse 516.” This is a period occupational address. The workshop interior, present-day numbering and the later company premises are still unverified. The DES transcription has UUID `3eb7cb51-6517-11ef-b615-0242ac104001`. [Printed page](https://files.genealogy.net/DES/Bonn%201856-57/Bonn-1856-095.jpg) · [Transcription](https://des.genealogy.net/search/show/10451462)
- **Palace.** The university’s published floor plans show the Arkadenhof, galleries and lecture-hall ranges. The historic plans catalogued as *Grundrisse des Schlosses zu Bonn* and the collection-history listing are further leads. An 1819 room plan identifying Plücker’s later cabinet has yet to be located. The chapter labels its threshold, shutters, bench positions and dimensions as reconstructions. [University floor plans](https://www.iaak.uni-bonn.de/en/assets/downloads/hauptgebaeude.pdf/view) · [Historic plans catalogue](https://www.deutsche-digitale-bibliothek.de/item/FRCZFIUK5LZ5IJQO3ALICNDOM36BARXD)
- **Cabinet inventories and Meyer.** The university archive’s PF 77 finding aid and the catalogue entry for the cabinet’s administration provide archival leads. Neither supplied a dated apparatus layout. Müller and Dörfel identify Meyer as Plücker’s assistant on p. 41 and cite his printed 1857 account. [PF 77 finding aid](https://www.uni-bonn.de/de/universitaet/medien-universitaet/medien-organisation-und-einrichtungen/medien-archiv/findbuch_pf_77_-philosophische_fakultaet_bis_1945.pdf) · [Cabinet administration record](https://www.deutsche-digitale-bibliothek.de/item/W6WEDINGS7N3CCGVOWI3CWVLWL2PIQRO) · [Physik Journal](https://pro-physik.de/zeitschriften/download/12846)
- **Firm records.** VDE’s museum account gives 1852 for settlement in Bonn and 1867 for Geißler & Co. The digitized profile does not supply the 1867 street number. Its 0.008 Torr attribution is kept separate from the exhibit’s estimated 0.08 mmHg floor. [Museum Geißlerhaus](https://www.vde.com/de/geschichte/karte/thueringen/museum-geisslerhaus)
- **Primary papers.** The digitized issues of volumes 103, 104, 105 and 107 and Guthrie’s August 1858 translation establish the field geometry and printed English pagination (series 4, vol. 16, no. 105, pp. 119–135). In volume 105, §90, the narrow glass sleeve is documented for a **specific trial** to confine blackening. A coloured sealing collar on the demonstration specimen remains unverified. Plücker’s letter of 9 January 1859 gives the three hydrogen colours. [Vol. 103](https://archive.org/details/sim_annalen-der-physik_1858_103_1) · [104](https://archive.org/details/sim_annalen-der-physik_1858_104_5) · [105](https://archive.org/details/sim_annalen-der-physik_1858_105_9) · [107](https://archive.org/details/sim_annalen-der-physik_1859_107_5) · [Guthrie, p. 119](https://archive.org/details/londonedinburghp16maga/page/119/mode/2up) · [Letter 3546](https://epsilon.ac.uk/view/faraday/letters/Faraday3546)

---

## Verified Sources & Citation Audit (`Candidate GEISSLER_SOURCES`)

Audit status as of **10 December 2026** (distinguishing verified references from search excerpts and scans pending full-text inspection):

| Source ID | Citation / Repository | Verification Status (10 Dec 2026) | Claims Supported |
| :--- | :--- | :--- | :--- |
| `geissler-physik-journal-2014` | Falk Müller & Günter Dörfel, *"Zwischen Wissenschaft und Handwerk. Der Glasinstrumentenbauer Heinrich Geißler und seine Schule"*, ***Physik Journal*** 13 (2014) Nr. 5, pp. 39– (`pro-physik.de`) | **Verified (citation & excerpt)** | `1852` Bonn arrival; `1855` Paris *"Medaille 1. Klasse"*; mercury pump reaching *"erstmals Drücke unterhalb von einem Torr"*; `1857` `~40 cm` fused-platinum tube in *Physikalisches Kabinett*; Plücker & Theodor Meyer Sept 1857 presentation; `1868` honorary doctorate; Goldstein `1876` |
| `geissler-dsb` | *Dictionary of Scientific Biography* — Heinrich Geissler (`encyclopedia.com`) | **Verified (excerpt)** | `1852` Bonn settlement; `c. 1855` Torricellian mercury pump (`1857–58` presentation, `1864` Giessen demo); `1868` honorary doctorate |
| `geissler-chemworld-1855` | *Chemistry World* — Geissler profile | **External review cited** | Describes Geissler’s `1855` Paris *Exposition Universelle* first-class medal as **silver** |
| `geissler-museum-vde` | Geisslerhaus Museum (Neuhaus am Rennweg) / VDE record (`vde.com`) | **Verified (excerpt)** | `1852` Bonn start; **`Geissler & Co.` established in Bonn in `1867`** (no verified street address) |
| `plucker-annalen-1858-59` | Julius Plücker, *"Ueber die Einwirkung des Magneten auf die elektrische Entladung in verdünnten Gasen"* & *"Fortgesetzte Beobachtungen..."*, ***Annalen der Physik und Chemie***, **Vols. 103 (pp. 88–106, 151–157), 104 (pp. 113–128), 105 (pp. 67–84), and 107 (pp. 77–103)** (`1858–1859`; Archive.org / Gallica) | **Four digitized issues checked. Vol. 105, §90 documents the sleeve trial.** | Exact 4-volume series (**no Vol. 106**); magnetic deflection of positive/negative light, capillary spectra, green glass-wall glow |
| `plucker-philmag-1858` | Julius Plücker (trans. F. Guthrie), *"On the Action of the Magnet upon the Electrical Discharge in Rarefied Gases"*, ***Philosophical Magazine***, **August 1858** *(catalogued as Ser. 4, Vol. 16, No. 105, pp. 119–135)* | **August 1858, translator and pp. 119–135 checked in the digitized issue** | Contemporary English dissemination of Plücker & Geissler’s 1858 discharge experiments |
| `plucker-faraday-1859` | Julius Plücker to Michael Faraday, **9 January 1859** (`epsilon.ac.uk`) | **Verified (citation & archive listing)** | Primary 1859 English vocabulary: **"positive light"** and **"negative light"** |
| `plucker-mactutor-copley` | MacTutor History of Mathematics (*Julius Plücker*) & **1866 Royal Society Copley Medal** citation (`mathshistory.st-andrews.ac.uk`) | **Verified via web search** | `16 July 1801` gravestone birth date; `1836` Bonn math chair; `1847` Bonn physics chair; `1866` Copley citation (capillary spectra, current-element positive deflection, magnetic-curve negative arch) |
| `bonn-versammlung-1857` | *Amtlicher Bericht über die 33. Versammlung deutscher Naturforscher und Ärzte zu Bonn* (`18–24 Sept 1857`) & Nägeli report, *Botanische Zeitung* `1857` | **Verified (citation & excerpt)** | Exact `18–24 September 1857` Bonn congress dates and presentation context |
| `bonn-cabinet-1819` | University of Bonn Collections (`universitaetssammlungen.de/sammlung/933`) & D. Geppert (ed.), *Preußens Rhein-Universität*, Bd. 1 | **Search excerpt only (full page & plans in Phase 0)** | Cabinet began in 1 lecture hall + 1 room at Poppelsdorfer Schloss; moved to central wing (*Mittelbau*) of main building in **`1819`** + third-floor room |
| `ulb-bonn-adressbuch` | ULB Bonn Digital Collections — *Bonner Kalender und Adreß-Buch* (`from 1863`) & *Bonner Adress-Buch* (`1865–67`) | **A separate 1856/57 directory survives. Printed p. 86 checked.** | Phase 0 lookup target for Geissler’s early workshop address |
| `precursor-discharge-lineage` | Callan (`1836`), Wagner (`1836`), Faraday (`1838`, `~1 Torr`), Grove (`1839`), Bunsen (`1841`), Masson & Breguet (`1841`), Ruhmkorff (`1851`), Masson (`1853` Torricellian vacuum), Becquerel (`1859`), Sprengel (`1865`), Hittorf (`1869`, *Annalen* 136), Rayleigh/Ramsay (`1894`), Ramsay/Travers (`1898`), Cooper Hewitt (`1901`), Claude (`3–18 Dec 1910`), GE/Westinghouse (`Apr 1938` / `1939 World’s Fairs`) | **Verified via web search & external review** | Chronological lineage & hard anachronism boundaries for the 1855–59 Bonn benches |
| `doe-history` *(existing)* | U.S. DOE Lighting History (`src/data/sources.ts`) | **Already registered** | Keep as high-level discharge timeline context alongside primary Bonn citations |

---

## Period Props, Vocabulary, Anachronism Guardrails & Modeled Physics

### 1. Explicit Anachronism & Terminology Guardrails

| Element | Historical Rule for the `1855–1859` Bonn Scenes |
| :--- | :--- |
| **No 1860s–1910 Uranium-Glass Tubes** | Surviving museum uranium-glass (*Uranglas*) Geissler tubes date c. `1890–1910`, and uranium-glass Ruhmkorff lamps date from the `1860s`. **Drop uranium-glass tubes from the 1855–59 benches.** Render only the documented **green glass-wall fluorescence** near the negative electrode on ordinary glass, and place *Uranglas* strictly in a post-1860s curatorial ledger note. |
| **No Noble Gases (`1894–1898`)** | Argon (`1894`) and neon, krypton, xenon (`1898`) were undiscovered in the 1850s. Offer **only** five period-accurate fills: **Rarefied Air**, **Hydrogen ($\text{H}_2$)**, **Nitrogen ($\text{N}_2$)**, **Carbonic Acid ($\text{CO}_2$)**, and **Mercury Vapor ($\text{Hg}$)**. |
| **No 1865 Sprengel Drop Pump** | Hermann Sprengel’s continuous mercury-drop pump dates to **1865**. Station 2 models strictly **Geissler’s c. 1855 Torricellian raising/lowering mercury-reservoir displacement pump** with ground-glass stopcock cycling. |
| **Period Battery & Coil Dates** | Power exclusively from **Bunsen (`1841`)** or **Grove (`1839`)** primary cells (`2 / 4 / 6` series steps via brass binding posts) feeding **Ruhmkorff’s improved induction coil (`patented 1851`; Callan `1836` lineage)** with a **Wagner hammer interrupter (`1836`)**. Omit the disputed Napoleon III prize date (`1858` vs. `1864`) from apparatus plaques. |
| **1858–59 Discharge Vocabulary** | Use Plücker’s primary terms (**"positive light"** / *positives Licht* and **"negative light"** / *negatives Licht*, per Plücker to Faraday, 9 Jan 1859) on in-world brass plaques and bench labels. Tag **"positive column"**, **"negative glow"**, **"Faraday dark space"**, **"cathode rays"** (Goldstein `1876`), and **"electrons"** (Thomson `1897`) explicitly as **`Curatorial / Modern Physics`**. |
| **Sealing Craft Tagging** | Label **fused platinum leads** as `Documented (1857, ~40 cm tube)`. Any cutaway rendering of colored lead sealing glass (*Einschmelzglas*) or thin internal lead-in glass sleeves must carry a **`Reconstructed assumption`** tag unless confirmed in Phase 0 *Annalen* scans. |
| **Bench Pressure Gauge (`mmHg` / `Torr`)** | Display physical barometer height in **`mmHg` / `Torr`** on the pump stand (`760 mmHg` down below `1 Torr`), labeling all numerical regime cutoffs explicitly as **`Curatorial / Modern Estimate`**. |

### 2. Modeled Discharge & Vacuum Physics (`Simulated` / `Curatorial / Modern Estimate`)

> **Source Boundary:** Period 1855–59 sources record qualitatively that Geissler’s mercury pump achieved **pressures below `1 Torr`** (*Physik Journal* 2014), surpassing Faraday’s `~1 Torr` ceiling (1838). Specific pressure transition numbers below are **`Curatorial / Modern Estimate`** simulation parameters calibrated for clear physical intuition, not primary 1858 manometer measurements.

- **Torricellian Mercury Displacement Pump (`geissler-simulation.ts`):**
  - Each manual pump cycle (`open exhaust stopcock → raise mercury bulb → close exhaust / open vessel stopcock → lower bulb`) reduces vessel pressure logarithmically from `760 mmHg` (`1 atm`) across Faraday’s `~1 Torr` boundary down toward an asymptotic floor (`~0.08 mmHg`, `Curatorial / Modern Estimate`).
  - Attempting to energize the tube with the stopcock open or a cracked base-metal seal admits atmospheric air (`760 mmHg`), collapsing the glow back to silence/spark breakdown.
- **Modeled Pressure Regimes (`Curatorial / Modern Estimate`):**
  - **Atmospheric / Rough (`> 20 mmHg`):** No continuous tube glow; discharge jumps only across the Ruhmkorff coil’s external safety spark gap.
  - **Early Rarefaction (`5–20 mmHg`):** Narrow, flickering sinuous filamentary streamer bridging the electrodes.
  - **Low-Pressure Striated Glow (`0.4–5 mmHg`, crossing Geissler’s `< 1 Torr` threshold):** Luminous **positive light** fills the tube body with alternating bright and dark **striations**, separated by a dark interval from the violet/blue **negative light** enveloping the negative platinum wire. Narrowing the bore (`Plücker capillary` geometry) concentrates current density and brightens emission lines for prism spectroscopy.
  - **Deep Geissler Evacuation (`~0.08–0.4 mmHg`, `Curatorial / Modern Estimate`):** Dark interval expands, luminous discharge softens, and vivid **green fluorescence** appears on the glass wall opposite/around the negative electrode (tagged `Documented phenomenon; threshold is Curatorial / Modern Estimate`).
- **Period Gas Emission Profiles (`Simulated` spectral & color presets):**
  - **Rarefied Air:** Soft rosy-violet / lavender positive light with bluish negative light (nitrogen + oxygen mix).
  - **Hydrogen ($\text{H}_2$):** Crimson-red / rose-pink capillary glow with crisp visible Balmer prism lines (`656 nm` red, `486 nm` blue-green, `434 nm` violet — wavelength tags marked `Curatorial / Modern Physics`).
  - **Nitrogen ($\text{N}_2$):** Warm peach-orange / rosy-pink striated positive light with violet negative glow and dense fluted molecular bands.
  - **Carbonic Acid ($\text{CO}_2$):** Pale bluish-white / greyish-white discharge with crisp striations.
  - **Mercury Vapor ($\text{Hg}$):** Bright bluish-green / cyan-white discharge (noting its strong invisible UV output—the physical link to Becquerel 1859 and 1938 fluorescent lamps).
- **Magnetic Deflection Geometry (`Simulated` geometry, grounded in *Annalen* vol. 103 and Guthrie’s translation):**
  - Bringing Plücker’s horseshoe electromagnet (`north` / `south` polarity toggle) beside the energized tube produces two distinct visual behaviors aligned with Plücker’s 1858 findings and the 1866 Copley Medal citation:
    1. **Positive light:** Curves **perpendicular to the magnetic field** like a flexible current-carrying wire (current-element / Ampèrian deflection; reverses direction when magnet polarity or coil commutator reverses).
    2. **Negative light & green glass-wall glow:** Concentrates into an arch tracing the **magnetic curves (lines of force)** between the pole faces, shifting the bright green fluorescent patch along the glass wall.
- **Electrode Sputtering & Milestone Completion:**
  - Running `6` Bunsen/Grove cells continuously slowly accumulates dark metallic platinum deposit (`sputteringOpacity: 0 → 0.55`) around the negative electrode end of the glass tube, visually illustrating the 1858 durability hurdle.
  - **Milestone (`geissler-discharge-1858`):** Evacuate a fused-platinum tube below `1 Torr`, sustain a steady striated discharge in Setting 2, log at least **two distinct gas spectra** on the capillary bench, and complete a **magnetic-deflection trial** with the horseshoe electromagnet.

---

## Target Architecture & Graph Invariants

### 1. Tech-Tree Graph Invariant (`src/data/tech-tree.ts` & `src/lib/tech-tree.ts`)

- The implemented node in `src/data/tech-tree.ts` has `col: 1, row: 2.95`, `branch: 'discharge'`, `prerequisites: ['arc-1809']`, `buildState: 'built-era'` and `optionalResearch: true`.
- **CRITICAL GRAPH INVARIANT (`src/lib/tech-tree.ts:105–128`):**
  - Downstream of `geissler-1850s` sits the discharge chain: `geissler-1850s` → `mercury-1901` *(not-built)* → `neon-1910` *(not-built)* → `ribbon-germer-1926` *(not-built)* → **`fluorescent-1938`** *(built-era)*.
  - Currently, `collectGatingAncestors(fluorescent-1938)` walks through `ribbon-germer-1926 → neon-1910 → mercury-1901 → geissler-1850s → arc-1809` and skips every `not-built` and `optionalResearch` node, retaining the current graph’s gates from both the incandescent and electrical-supply paths. The implementation check resolves `langmuir-1913`, `davy-1802`, `edison-1879` and `inside-frost-1925`.
  - **Recommended Graph Rule (`optionalResearch: true`):** When promoting `geissler-1850s` to `buildState: 'built-era'`, `eraId: 'geissler-1850s'`, **set `optionalResearch: true`** (matching `arc-1809`, `lindsay-1835`, `delarue-1840`, and `demoleyns-1841`). Because `collectGatingAncestors` passes `requireSideStudy = target.optionalResearch`, `geissler-1850s` will **require researching `arc-1809`** to unlock in campaign mode (preserving true historical discharge progression from 1808 Carbon Arc), **without** unexpectedly breaking `langmuir-1913 → fluorescent-1938` progression or failing existing tests in `src/lib/tech-tree.test.ts:133–153`.
  - *Alternative (Strict Discharge-Branch Gating):* Omitting `optionalResearch: true` would force players to complete `davy-1802 → arc-1809 → geissler-1850s` in addition to `langmuir-1913` before unlocking `fluorescent-1938`, requiring explicit updates to `src/lib/tech-tree.test.ts:133–172`. Confirm preference before implementation.

### 2. Full-Scale Dual-Venue Third-Person Campus (`src/components/light-explorer/scene/geissler/`)

Mirrors `src/components/light-explorer/scene/delarue/` (`CampusCanvas`, `WorkshopWalk`, `useCampusControls`, `useCampusKeys`, `VisitorWork`, `walkingGrid`):

```
┌───────────────────────────────────────────────────────────────────────────┐
│                      Light Explorer Shell & Tech Tree                     │
│  TechTreeBoard (geissler-1850s) · TimelineGateway · useExplorer Store     │
│  [geisslerVenue: 'geissler-workshop' | 'bonn-cabinet'] · Milestones       │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ enters playable Bonn era
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                   GeisslerCampus.tsx & CampusCanvas                       │
│  ┌──────────────────────────────┐   ┌──────────────────────────────────┐  │
│  │ Third-Person Walk & Camera   │   │ Pure Discharge & Vacuum Engine   │  │
│  │ · GeisslerWalk ->            │   │ · geissler-simulation.ts reducer │  │
│  │   WorkshopWalk + Avatar Rig  │   │ · Torricellian pump cycle math   │  │
│  │ · Dual-venue walking grids   │   │ · Sub-1 Torr regime model        │  │
│  │ · VisitorWork hand actions   │   │   (Curatorial / Modern Estimate) │  │
│  │ · Bench close-up framing     │   │ · Bunsen/Grove + Ruhmkorff coil  │  │
│  └──────────────┬───────────────┘   │ · Gas spectra, striations, mag.  │  │
│                 │                   │   deflection & wall sputtering   │  │
│                 ▼                   └─────────────────┬────────────────┘  │
│  ┌──────────────────────────────┐                     ▼                   │
│  │ Dual Full-Scale 3D Venues    │   ┌──────────────────────────────────┐  │
│  │ · Venue 1: BonnStreet +      │   │ Interactive Apparatus & HUD      │  │
│  │   GeisslerWorkshopBuilding   │   │ · GeisslerTubeRig (~40 cm plain  │  │
│  │ · Venue 2: BonnSchloss +     │   │   & Plücker capillary + cutaway) │  │
│  │   PluckerCabinetBuilding     │   │ · GeisslerMercuryPump (stopcock  │  │
│  │   (shuttered dark-room mode) │   │   & animated Torricelli column)  │  │
│  └──────────────────────────────┘   │ · RuhmkorffBench (cells, Wagner  │  │
│                                     │   hammer, horseshoe magnet)      │  │
│                                     │ · GeisslerHud (venue switcher,   │  │
│                                     │   spectrum strip & ledger modal) │  │
│                                     └──────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## Visitor Loop & Working Stations (Both Full-Scale Settings)

### Setting 1 · Heinrich Geissler’s Workshop (`geissler-workshop`)

1. **Arrival · Bonn / Poppelsdorf Street Frontage:**
   - Spawn on the cobblestone street in third-person follow camera (WASD/arrows, click-to-walk, drag-to-look) and walk through the workshop door.
   - Opening plaque introduces **Heinrich Geissler (`1814–1879`)**, his **1855 Paris first-class medal (*Medaille 1. Klasse*)**, his **`c. 1855` mercury displacement pump**, the **`1857` `~40 cm` fused-platinum tube**, and the **`18–24 September 1857` Bonn congress** presentation by **Plücker and Theodor Meyer**.
2. **Station 1 · Glassblowing & Fused-Platinum Seal Bench:**
   - Choose between the **`~40 cm` plain Geissler tube (`1857`)** and the narrow-waist **Plücker capillary spectral tube**.
   - Compare a cracked base-metal lead test against Geissler’s **fused platinum leads** (`Assembly` / `Cutaway` / `X-Ray` modes, clearly tagging any optional *Einschmelzglas* collar/sleeve detail as `Reconstructed assumption`).
3. **Station 2 · Torricellian Mercury Displacement Pump (`c. 1855`) & Gas Manifold:**
   - Operate the ground-glass stopcock and raise/lower the mercury reservoir bulb via animated `VisitorWork` hand actions.
   - Watch the mercury barometer drop past Faraday’s `~1 Torr` barrier into the **sub-1 Torr Geissler regime** (`Curatorial / Modern Estimate`), backfill **Air, $\text{H}_2$, $\text{N}_2$, $\text{CO}_2$, or $\text{Hg}$ vapor**, seal off the tip, and transfer via street portal or HUD switcher to **Setting 2 (`bonn-cabinet`)**.

### Setting 2 · University of Bonn *Physikalisches Kabinett* (`bonn-cabinet`)

4. **Arrival · *Kurfürstliches Schloss (Mittelbau)* Threshold & Window Shutters:**
   - Walk from the Baroque palace frontage into Plücker’s *Physikalisches Kabinett* (`1819` *Mittelbau* relocation documented; exact `1858–59` room dimensions tagged `Reconstructed assumption`).
   - Close the **wooden window shutters** to dim daylight into a true dark-room optical posture so faint striations, capillary spectra, and green glass-wall fluorescence read clearly without exaggerated neon bloom.
5. **Station 3 · Bunsen (`1841`) / Grove (`1839`) Cell Bank & Ruhmkorff Coil (`patented 1851`):**
   - Select **Bunsen** or **Grove** cells (`2 / 4 / 6` in series via brass binding posts) and close the primary commutator switch to drive **Ruhmkorff’s induction coil** and vibrating **Wagner hammer interrupter (`1836`)**.
   - Sweep pressure from atmospheric down below `1 Torr` to compare external spark-gap breakdown, flickering streamers, striated **positive light** + **negative light**, and deep-vacuum **green glass-wall fluorescence**.
6. **Station 4 · Capillary Spectroscope & Horseshoe Electromagnet Bench:**
   - Inspect characteristic emission colors and the prism **spectral-band strip** across all five period gases (`Air`, `H₂`, `N₂`, `CO₂`, `Hg`).
   - Position Plücker’s **horseshoe electromagnet** (`Off / North / South`) to observe perpendicular current-element bending of the **positive light** alongside the **magnetic-curve arching** of the **negative light** and shifting green glass-wall glow.
   - Watch progressive **platinum sputtering blackening** at sustained high power; record the sub-1 Torr striated run, two gas spectra, and a magnetic-deflection trial to unlock **`geissler-discharge-1858`**.
7. **Station 5 · Bonn Research Ledger & Discharge Lineage Audit:**
   - Browse tagged citations (*Annalen* Vols. `103–105, 107`; Plücker to Faraday `9 Jan 1859`; *Phil. Mag.* `Aug 1858`; *Physik Journal* `2014`; `1866` Copley citation), explicit archival gaps, the post-1860s **uranium-glass (*Uranglas*)** and 1894–98 **noble-gas** anachronism audits, and the forward discharge chain to **Becquerel (`1859`) → Hittorf (`1869`) → Cooper Hewitt (`1901`) → Claude (`1910`) → Fluorescent (`1938–39`)**.

---

## Implementation Touchpoints

- **Data & Source Registry:**
  - `src/data/geissler-era.ts` *(new)*: `GEISSLER_SOURCES`, `GEISSLER_REFS`, `GEISSLER_SUMMARY`, `GEISSLER_EVIDENCE` (tagged with `Documented (primary)`, `Documented (secondary)`, `Archival gap`, `Reconstructed assumption`, `Curatorial / Modern Estimate`, `Curatorial / Modern Physics`), five period gas profiles (`air`, `hydrogen`, `nitrogen`, `co2`, `mercury`), pressure-regime constants, and ledger comparison tables.
  - `src/data/sources.ts`: register `GEISSLER_SOURCES`.
  - `src/data/eras.ts`: insert `geissler-1850s` (`year: 1858`, `period: '1855–59'`, `sceneId: 'geissler-1850s-bonn'`) after `demoleyns-1841`.
  - `src/data/tech-tree.ts`: promote `geissler-1850s` to `buildState: 'built-era'`, `eraId: 'geissler-1850s'`, **`optionalResearch: true`** *(unless strict Discharge-branch gating is chosen)*, keeping `prerequisites: ['arc-1809']`, `researchAchievements: ['geissler-discharge-1858']`, `researchLabMilestones: ['geissler-discharge-1858']`, and upgrading `icon` / `researchHint`.
- **Store, Routing & Gateway:**
  - `src/lib/store/types.ts`: extend `EraId` with `'geissler-1850s'`; add `GeisslerVenue = 'geissler-workshop' | 'bonn-cabinet'`, `geisslerVenue`, and `setGeisslerVenue` on `ShellSlice` (mirroring `DeLaRueVenue`).
  - `src/lib/store/slices/shell.ts`: add `geisslerVenue` state/setter and mark `'geissler-1850s'` walkable.
  - `src/components/light-explorer/scene/campus/CampusCanvas.tsx`: add `'geissler-1850s'` entry to `AIR_TINT` (and exclude dust overlay if custom optical clarity is preferred, matching `delarue-1840`).
  - `src/components/light-explorer/gateway/workshops.ts`, `BulbSilhouette.tsx`, `TechNodeIcon.tsx`, `TimelineGateway.tsx`, `LightExplorerApp.tsx` (lazy-load `GeisslerCampus`, transition label `'1855–59 — Bonn · Geissler & Plücker'`, document title).
- **Achievements, Milestones & Semantic Layer:**
  - `src/lib/achievements.ts` (`geissler-discharge-1858` + optional `geissler-magnet-arch`), `src/lib/lab-milestones.ts`, `AchievementCabinet.tsx`, `CoachMarks.tsx`, `SemanticLayer.tsx`.
- **Dual-Venue Scene & Pure Simulation (`src/components/light-explorer/scene/geissler/`):**
  - `geissler-layout.ts`, `geissler-workshop-layout.ts`, `geissler-cabinet-layout.ts`: full-scale `1 unit = 1 metre` venue envelopes, collisions, station stops, and walkable grid coordinates.
  - `geissler-simulation.ts`: pure reducer & physics model (Torricellian mercury pump cycles, `760 → ~0.08 mmHg` logarithmic evacuation, air-leak reset on open stopcock/cracked base-metal seal, five gas emission & spectral profiles, `2/4/6` Bunsen/Grove cells + Ruhmkorff coil state, striation phase/count, positive-light transverse vs. negative-light magnetic-curve deflection, platinum sputtering accumulation, and milestone unlock checks).
  - `GeisslerCampus.tsx`, `GeisslerWalk.tsx`, `BonnStreet.tsx`, `GeisslerWorkshopBuilding.tsx`, `PluckerCabinetBuilding.tsx`, `GeisslerTubeRig.tsx`, `GeisslerMercuryPump.tsx`, `RuhmkorffBench.tsx`, `GeisslerHud.tsx`, `geissler-note.ts`, `geissler.test.ts`.
- **Existing Tests Requiring Planned Update:**
  - `src/lib/tech-tree.test.ts`: add progression assertions verifying `arc-1809` unlocks `geissler-1850s`, `geissler-discharge-1858` marks it `researched`, `fluorescent-1938` remains unblocked by `optionalResearch: true` (if kept optional), and all `GEISSLER_SOURCES` resolve in `SOURCE_MAP`.

---

## Verification Plan

1. **Phase 0 Archival & Cartographic Audit (Before 3D Meshing):** Complete the 5-item Phase 0 checklist (ULB Bonn *Bonner Kalender und Adreß-Buch*, University of Bonn *Mittelbau* `1819` plans, *Universitätsarchiv Bonn*, Geisslerhaus Museum, and full-text *Annalen* `Vols. 103–105, 107` + *Phil. Mag.* `Aug 1858` scan check) and update any `Archival gap` / `Reconstructed assumption` tags accordingly.
2. **Pure Simulation & Graph Unit Tests (`node:test`):**
   - `geissler.test.ts`: verify logarithmic Torricellian mercury pump evacuation below `1 Torr`, cracked base-metal vs. fused-platinum vacuum retention, all five period gas profiles (ensuring zero noble gases or uranium glass on 1855–59 benches), `2/4/6` Bunsen/Grove cell steps, Wagner interrupter / Ruhmkorff excitation regimes, positive-light transverse vs. negative-light magnetic-curve deflection polarity, sputtering accumulation, tick-rate invariance, and street-to-station pathfinding in both Bonn venues.
   - `tech-tree.test.ts`: verify `davy-1802 → arc-1809 → geissler-1850s` unlocking, `optionalResearch` behavior against `fluorescent-1938`, and complete `SOURCE_MAP` registration.
3. **Static & Build Verification:** `npm run test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`.
4. **Interactive Dual-Venue Browser Walkthrough:** Enter `1850s–60s` from both the Tech Tree and Timeline Carousel onto Setting 1 (Bonn street & Geissler workshop), inspect `~40 cm` plain and Plücker capillary tubes in `Assembly / Cutaway / X-Ray`, pump below `1 Torr` via animated mercury-bulb and stopcock cycles, fill period gases, transfer to Setting 2 (*Kurfürstliches Schloss · Mittelbau* cabinet), close the wooden shutters, wire `2/4/6` Bunsen/Grove cells to the 1851 Ruhmkorff coil, inspect striated *positive light* & *negative light*, test the horseshoe electromagnet and green glass-wall fluorescence, log two spectra to unlock `geissler-discharge-1858`, audit the Bonn Research Ledger, and verify desktop, mobile portrait/landscape, `low` quality, and `reduced` motion.
