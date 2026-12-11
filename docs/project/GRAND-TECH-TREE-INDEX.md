# Grand Electric Lighting Tech Tree — Master Index & Stage-2 Plan

**Purpose:** Complete, source-backed chronological and branching index of electric lighting evolution from 1802 through 2013, mapped against what is **already buildable in the 3D labs** versus **Not Built Yet**, plus explicit **no-invention gap periods** and the Stage-2 design for interactive cards, hidden-until-clicked sources, and hybrid artwork.

---

## 1. Status Legend (Repo Build Audit)

| Badge | Meaning |
| :--- | :--- |
| **Built (3D Lab)** | Full playable 3D era/workshop or campaign chapter already exists in `src/components/light-explorer/scene/`. |
| **Built (Lab Sub-Step)** | Already buildable as a physical bench job, `Order`, or mini-game inside an existing 3D lab (e.g., `copperLeads`, `stemJig`, `incFrostJig`, `HidCeramics` bench). |
| **Not Built Yet** | Verified historical milestone **not yet implemented** as a playable 3D build/workshop in the repo—marked clearly for gradual expansion. |
| **No Invention Recorded** | Historical span with no major standalone electric-lamp invention recorded in the verified baseline (explicitly labeled so timeline gaps stay clear). |

---

## 2. Master Chronological & Branching Index

### Era 0 · Pre-1879 Precursors (1802–1878)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1802** | **Early Platinum-Strip Incandescence (Humphry Davy):** Passed current from a voltaic pile through a thin platinum strip, demonstrating resistive incandescent glow (Vasily Petrov independently demonstrated carbon-arc discharge in 1802). | Thermal Precursor | Root | **Not Built Yet** | Royal Institution / Smithsonian lighting history (`doe-history`, `si-lighting-revolution`) |
| **c. 1808–1810 (1809)** | **Public Carbon-Arc Demonstration (Humphry Davy):** Intense arc discharge across two charcoal/carbon rods at the Royal Institution (variously dated 1808–1810; commonly cited as 1809)—too blinding for indoor homes, later adapted for street lighting. | Precursor / Arc | `1802` | **Not Built Yet** *(lore only in `history.ts`)* | `history.ts` (`early-experiments`), `doe-history` |
| **1811–1834** | *No major electric lamp breakthrough recorded in this span* (early battery/generator limitations kept arc/incandescent lamps experimental). | — | — | **No Invention Recorded** | — |
| **1835** | **Constant Electric Light Demo (James Bowman Lindsay):** Demonstrated a steady electric light in Dundee (reported 25 July 1835); technical details of his burner remain sparsely documented, and it lacked practical vacuum and grid power. | Thermal Precursor | `c. 1808–1810` | **Not Built Yet** | Dundee press / lighting history surveys |
| **1836–1839** | *No major electric lamp breakthrough recorded in this span.* | — | — | **No Invention Recorded** | — |
| **1840** | **Vacuum Platinum-Coil Lamp (Warren de la Rue):** Enclosed a coiled platinum filament inside an evacuated glass tube to slow oxidation—proved the vacuum-enclosure principle, though too costly for commercial use. | Thermal Precursor | `1835` | **Not Built Yet** | ETHW / lighting history surveys |
| **1841** | **First Incandescent Lamp Patent (Frederick de Moleyns):** Granted the first incandescent electric lamp patent (powdered charcoal heated between platinum wires inside an evacuated globe). | Thermal Precursor | `1840` | **Not Built Yet** | ETHW / Britannica |
| **1842–1849** | *No major commercial electric lamp breakthrough recorded in this span.* | — | — | **No Invention Recorded** | — |
| **1850s–1860s** | **Geissler Gas-Discharge Tubes (Heinrich Geissler & Julius Plücker):** Evacuated glass tubes containing low-pressure gases excited by high voltage—the ancestor of neon, mercury-vapor, and fluorescent tubes. | Discharge Precursor | `c. 1808–1810` | **Not Built Yet** | DOE lighting history |
| **1870–1877** | *Gap before practical high-vacuum filaments* (Sprengel mercury vacuum pump improvements enabled late-1870s bulb trials). | — | — | **No Invention Recorded** | — |
| **1878–Feb 1879** | **Joseph Swan Carbon-Filament Lamp (UK):** First public showing in Newcastle on **18 Dec 1878**, followed by his 700-person lecture demonstration on **3 Feb 1879** using evacuated carbon-filament glass bulbs. | Thermal Precursor | `1841` | **Built** · optional three-venue study | [Swan research and survey](../1878-swan-carbon-filament/SURVEY.md) |

---

### Era 1 · Menlo Park & Early Incandescent System (1879–1896)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1879 (Early–Oct)** | **Copper Binding Leads, Platinum Spiral & Thermal Shunt:** Terminal leads (`pope-1872-binding-posts`), platinum/iridium coil trials, and thermal regulator (`US 214,636`, granted 22 Apr 1879). | Thermal | `1878–Feb 1879` | **Built (Lab Sub-Step)** (`menlo-campaign.ts`: Ch. 1–3) | `pope-1872-binding-posts`, `us-214636`, `rutgers-platinum-spiral-paper` |
| **22 Oct 1879** | **Carbonized Cotton-Thread Vacuum Lamp (Edison / Batchelor):** Straight carbonized thread in evacuated glass (`18 cells`, `113 Ω`, ~13.5 h). | Thermal | `1879` Early Trials | **Built (Lab Sub-Step)** (`menlo-campaign.ts`: Ch. 5) | `rutgers-carbon-filament`, `rutgers-batchelor-1831` |
| **31 Dec 1879** | **Menlo Park Bristol-Board Horseshoe Lamp:** Practical high-resistance carbon horseshoe filament in a Sprengel-evacuated sealed bulb (`shift-1879`; `US 223,898`, filed 4 Nov 1879, granted 27 Jan 1880 for carbonized cotton/linen/wood/paper filaments). | Thermal | `22 Oct 1879` | **Built (3D Lab)** (`MenloParkCampus.tsx`) | `si-nmah-995925`, `rutgers-demo`, `nps-handbook` |
| **1880** | **Carbonized Bamboo Filament:** Longer-life structural bamboo filament first tried July 1880 (covered by **`US 251,540`**, filed 6 Aug 1880, granted 27 Dec 1881—separate from `US 223,898`). | Thermal | `31 Dec 1879` | **Built (Lab Sub-Step)** (`FilamentTrialsCard.tsx`) | `rutgers-carbon-filament`, `doe-history` |
| **1880–1881** | **Edison Screw Base:** Original threaded screw base appeared in **1880** and improved design in **1881**, standardizing socket contact over flat neck plates. | Thermal | `31 Dec 1879` | **Not Built Yet** *(displayed in `LampBaseComparison.tsx` / `history.ts`)* | `si-screw-1881`, `si-nmah-995925` |
| **1882** | **Pearl Street Central Power Station:** Generation, distribution, wiring, and metering turning bulbs into a city lighting system. | System | `1880–1881` | **Not Built Yet** *(context in `history.ts`)* | `doe-history` |
| **1883–1896** | *No major fundamental lamp-type invention recorded in this span* (incremental carbon manufacturing improvements; Edison & Swan merge 1883; early Moore tube discharge experiments begin in the mid-1890s). | — | — | **No Invention Recorded** | — |

---

### Era 2 · Early Discharge & Refractory Filaments (1897–1921)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1897** | **Nernst Ceramic Glower Lamp (Walther Nernst):** Heated rare-earth oxide rod emitting bright light in open air without vacuum (required preheater). | Thermal / Oxide | `1882` | **Not Built Yet** | Smithsonian / historical lighting records |
| **1898–1902** | **Osmium Metal-Filament Lamp (Carl Auer von Welsbach):** Patented around 1898–1899 and commercialized in 1902 (*Auer-Oslicht*)—early refractory metal filament proving higher temperature operation than carbon, though scarce and fragile. | Thermal | `1880` / `1882` | **Not Built Yet** *(precursor context in `tungsten-era.ts`)* | USPTO / Tungsram Újpest records (`ujpest-works-1900`) |
| **1901** | **Cooper Hewitt Mercury-Vapor Lamp (`US 682,692`):** Early commercial mercury-vapor gas-discharge lamp producing blue-green industrial light, competing alongside Daniel McFarlan Moore's contemporary Moore gas-discharge tubes. | Gas Discharge | `1850s` Geissler + `1882` Grid | **Not Built Yet** | DOE / Smithsonian history |
| **1902–1905 (Tantalum)** | **Tantalum Metal-Filament Lamp (Werner von Bolton, Siemens & Halske):** Invented in 1902 and sold commercially in 1905; durable drawn tantalum roughly doubled carbon lamp efficacy before tungsten took over. | Thermal | `1898–1902` Osmium | **Not Built Yet** | Smithsonian (`si-nmah-704380`) / Lamptech |
| **1904–1905 (Tungsten)** | **Just & Hanaman Sintered Tungsten Filament:** Deposited tungsten on carbon (1904) and extruded tungsten paste through a die (1905), firing sintered brittle arches in vacuum. | Thermal | `1898–1902` Osmium | **Built (3D Lab)** (`TungstenLaboratory`, `SinterGameCard`, `Újpest` scenario) | `patent-us1018502a`, `lamptech-tungsram-history`, `si-nmah-751122` |
| **1904–1907 (GEM)** | **GE Metallized Carbon (`GEM`) Filament (Willis R. Whitney):** Electric-furnace graphitized carbon filament developed 1904 and marketed ~1905–1907 with ~25% higher efficiency than standard carbon. | Thermal | `1880` Bamboo | **Not Built Yet** | Smithsonian / GE lighting history |
| **1907** | **H. J. Round Electroluminescence (SiC):** First observed electrically excited light from a silicon-carbide crystal—faint solid-state precursor to LEDs. | Solid-State Precursor | `1882` Grid | **Not Built Yet** *(archive note in `led-era.ts`)* | `nobel-round-1907` |
| **1908–1909** | *Paste tungsten production scaling at Újpest (Pinter 1909)* — no new lamp principle. | — | — | **No Invention Recorded** | `tungsten-era.ts` |
| **1910 (Coolidge)** | **Ductile Drawn Tungsten Wire (William Coolidge, GE):** Swaged and hot-drawn tungsten through diamond dies into tough, bendable wire. | Thermal | `1904–1905` Tungsten | **Built (Lab Sub-Step)** (`drawn-wire` corner in 1904 lab + `wire` stock in 1913) | `si-coolidge-bio`, `si-nmah-704238` |
| **1910 (Claude)** | **Neon Gas-Discharge Tube (Georges Claude):** High-voltage neon/argon sealed glass tubes unveiled at the 1910 Paris Motor Show for bright signage. | Gas Discharge | `1901` Mercury Vapor | **Not Built Yet** | DOE / Smithsonian history |
| **1911** | *No major new lamp invention recorded.* | — | — | **No Invention Recorded** | — |
| **1912 (Steinmetz)** | **Early Metal-Halide Arc Experiment (C. P. Steinmetz):** Patented mercury lamp with halide salts (granted 1912); wandering arc caused uneven color. | Discharge Precursor | `1901` Mercury Vapor | **Not Built Yet** *(note in `hid-era.ts`)* | `si-steinmetz` |
| **1912 (Dumet)** | **Dumet Hermetic Seal Wire (Colin G. Fink, GE):** Developed c. 1912 (`US 1,498,908`, filed 1915, granted 1924) as copper-clad nickel–iron wire matching glass expansion to replace costly platinum leads; Byron Eldred separately patented low-expansion composite wire in **`US 1,140,136`** (1915). | Thermal / Manufacturing | `1910` Drawn Wire | **Built (Lab Sub-Step)** (`incStemJig` press in `IncandescentCampus.tsx`) | `patent-us1140136a` (Eldred), `US 1,498,908` (Fink) |
| **1913 (Langmuir)** | **Nitrogen-Filled Coiled Tungsten (`Mazda C`):** Coiled drawn tungsten inside an inert nitrogen fill suppressed evaporation and convective heat loss (`gas-recipe-win`, `coil-wound`). | Thermal | `1910` Drawn Wire | **Built (3D Lab)** (`LangmuirLaboratory`, `GasExperimentCard`, `WindingGameCard`) | `patent-us1180159a`, `patent-us1082933a`, `nobel-langmuir` |
| **1914–1916** | *WWI production & early Mazda C scaling; no separate new lamp category recorded.* | — | — | **No Invention Recorded** | — |
| **1917 (patent 1922)** | **Non-Sag Doped Tungsten Wire (Aladár Pacz):** K–Si–Al doping invented/filed **20 Feb 1917** (granted **`US 1,410,499`**, 21 Mar 1922) prevented high-temperature coil sag. | Thermal | `1913` Langmuir | **Built (Lab Sub-Step)** (`incWinderJig` wind in `IncandescentCampus.tsx`) | `patent-us1410499a` |
| **1918–1920** | *Post-war standardization; no major new lamp type recorded.* | — | — | **No Invention Recorded** | `nela-park-nrhp` |
| **1921** | **First Coiled-Coil Filament Bulb (Junichi Miura, Japan):** Created the earliest double-helical tungsten filament at Hakunetsusha (Toshiba predecessor), shrinking heat loss further. | Thermal | `1917` Non-Sag Tungsten | **Not Built Yet** *(later 1936 coiled-coil is built)* | Historical lighting records / Wikipedia |

---

### Era 3 · Mature Incandescent & Fluorescent Breakthroughs (1922–1961)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1922** | **Tipless Incandescent Stem Exhaustion (Loris E. Mitchell & Arthur J. White):** Exhausted and tipped off bulbs through an internal stem tube (`US 1,423,956`, granted 25 Jul 1922), eliminating the fragile top tip. | Thermal / Manufacturing | `1913` Langmuir | **Built (Lab Sub-Step)** (`incStemJig` press in `IncandescentCampus.tsx`) | `patent-us1423956a` |
| **1923–1924** | *Osram-GEC Hirst Lab experimental coiled-coil bulb (`1924`); no commercial launch yet.* | — | — | **No Invention Recorded** | `lamptech-coiled-coil` |
| **1925** | **Pipkin Inside-Frosted Bulb (Marvin Pipkin, GE):** Invented/filed 29 Jun 1925 (granted `US 1,687,510` in 1928)—two-step acid etching diffused glare without weakening glass. | Thermal / Optics | `1922` Tipless Bulb | **Built (Lab Sub-Step)** (`incAcidJig` / `incFrostJig` in `1936` scenario) | `patent-us1687510a` |
| **1926–1931** | **Ribbon Glass Blowing (`1926/1933`) & High-Pressure Vapor Patent (Edmund Germer, filed Dec `1926`):** Mass glass-bulb forming & foundational UV-to-phosphor discharge patent. | Manufacturing / Discharge | `1925` / `1901` | **Not Built Yet** | `asme-ribbon-machine`, `cmog-pitney-glass` |
| **1932** | **Low-Pressure Sodium (LPS) Street Lamp (Philips):** Sodium-resistant glass enabling high-efficacy monochromatic yellow roadway lighting. | Gas Discharge | `1901` + `1926` Germer | **Not Built Yet** | Edison Tech Center / lighting surveys |
| **1933** | *GE New Pitney Glass Works installs ribbon machine (`1933`); no new lamp chemistry.* | — | — | **No Invention Recorded** | `cmog-pitney-glass` |
| **1934–1937** | **Commercial Coiled-Coil Incandescent Lamp:** Osram European launch (`1934`), Sylvania/Smithells patents (`1934–36`), and GE 50/60/100 W U.S. rollout (`1936–37`, `shift-1936`, `photometry-1936`). | Thermal | `1921` Miura + `1925` Inside Frost | **Built (3D Lab)** (`IncandescentCampus`, `IncandescentBench`) | `patent-us2034540a`, `patent-us2067746a`, `philips-1941-efficacy` |
| **1938** | **Commercial Fluorescent Tube (GE Nela Park):** Low-pressure mercury UV discharge converted to visible light by an inner phosphor coating (`shift-1938`, `photometry-1938`). | Gas Discharge | `1901` + `1926` Germer + `1913` Physics | **Built (3D Lab)** (`CampusGame` fluorescent, `FluorescentBench`) | `inman-1938-fluorescent`, `aiee-1938-fluorescent`, `patent-us2259040a` |
| **1939–1953** | *No major new electric lamp category recorded* (WWII fluorescent scaling; post-war ballast/phosphor refinement). | — | — | **No Invention Recorded** | — |
| **1954–1958** | **Translucent Polycrystalline Alumina (`Lucalox` Ceramic, Burke & Coble):** Magnesia-assisted sintered alumina withstanding ~1,280 °C corrosive sodium vapor (`US 3,026,210`). | Materials / Discharge | `1938` | **Built (Lab Sub-Step)** (`HidCeramics` / `research` firing bench in 1962 HID) | `ge-burke-memorial`, `patent-us3026210a` |
| **1959** | **GE Quartzline Tungsten-Halogen (`500T3Q/CL`):** Trace iodine in compact fused quartz redeposited evaporated tungsten back onto the filament (`shift-1959`, `comparison-1959`). | Thermal | `1934–1937` Coiled-Coil | **Built (3D Lab)** (`CampusGame` halogen, `HalogenBench`) | `si-halogen-timeline`, `patent-us2883571a`, `ge-1960-quartzline` |
| **1960–1961** | *Gilbert Reiling metal-halide lamp research & Jan 1961 patent filing (`US 3,234,421`) leading into 1962.* | Discharge | `1912` Steinmetz + `1938` | **Not Built Yet** *(records in `hid-era.ts`)* | `si-reiling`, `patent-us3234421a` |

---

### Era 4 · High-Intensity Discharge, Compact Fluorescent & Solid-State Birth (1962–1992)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1962–1966 (HID)** | **Multi-Vapor Metal Halide (`1962` / `1964` World's Fair) & Lucalox HPS (`1962` announcement / `1963` Schmidt patent / `1965` catalog / `1966` commercial release):** High-output arc lamps (`>100 lm/W`, `shift-1962`). | Gas Discharge (HID) | `1954–58` Translucent Alumina + `1960–61` Reiling | **Built (3D Lab)** (`HidCampus.tsx`, 1962–65) | `si-hid-timeline`, `ies-hps-1965`, `patent-us3248590a` |
| **1962 (LED)** | **GaAsP Visible Red Indicator LED (Holonyak & Bevacqua, GE):** First practical visible semiconductor p-n junction emitter (indicators, not room lighting). | Solid-State LED | `1907` SiC + `1882` Circuits | **Built (3D Lab)** (`LedCampus` Ch. 1 Origins Exhibit) | `holonyak-bevacqua-1962`, `doe-history` |
| **1967–1968** | *Lucalox seal/reservoir revisions & early green/yellow GaP indicator LED development.* | HID / Solid-State | `1962–1966` / `1962` | **Built (Lab Sub-Step)** (1965/1967 prototype exhibits in `HidCampus`) | `si-hid-timeline`, `lamptech-lucalox-prototype` |
| **1969–1973** | **Early GaN Blue/Violet Devices (Maruska & Pankove):** Blue GaN electroluminescence (`1971`) and Maruska's Mg-doped blue-violet GaN MIS LED (produced **`1972`**, published `1973`); low-efficiency lab emitters. | Solid-State LED | `1962` Red LED | **Built (Lab Sub-Step)** (`LedCampus` Ch. 1 exhibit) | `national-academies-ssl-ch3`, `sarnoff-gan-1972` |
| **1974–1978** | **Rare-Earth Aluminate Phosphors (Philips Eindhoven):** Narrow-band red/green/blue phosphors surviving intense compact-tube UV flux (accelerated by post-1973 energy efficiency push). | Gas Discharge (CFL) | `1938` Fluorescent | **Not Built Yet** *(documented in `cfl-era.ts`)* | `philips-tech-review-1977`, `patent-gb1517883a`, `si-vrenken` |
| **1976–1977** | **SL1000 & GE Edward Hammer Spiral CFL Prototype:** Compact folded/helical prototypes (Hammer's 1976 spiral shelved due to glass-forming cost). | Gas Discharge (CFL) | `1974–78` Phosphors | **Built (Lab Sub-Step)** (`CflCampus` Design Paths bench) | `lamptech-sl1000`, `si-nmah-751188` |
| **1978–1979** | *PNNL 1979 electronic-ballast unveiling note; no broad consumer CFL launch yet.* | — | — | **No Invention Recorded** | `pnnl-cfl-america` |
| **1980** | **Philips SL-18 Integral CFL:** Folded double-U tube + integral magnetic ballast in an E27/B22 envelope (`18 W`, `900 lm`, `shift-1980`). | Gas Discharge (CFL) | `1974–78` + `1976` | **Built (3D Lab)** (`CflCampus.tsx`, Terneuzen) | `philips-sl18-1980-uk`, `zeeland-philips-terneuzen` |
| **1981–1985** | **Modular Econ-Nova (`1981` Smithsonian / `1983` Lamptech) & Electronic Ballast CFLs (`1982–1985` Dulux EL / PL-9):** High-frequency electronic ballasts cut weight, hum, and 100 Hz flicker. | Gas Discharge (CFL) | `1980` SL-18 | **Built (Lab Sub-Step)** (`CflCampus` PL-line & path comparison) | `si-nmah-751318`, `lamptech-dulux-el`, `tue-reinders-1986` |
| **1985–1989** | *Akasaki & Amano low-temperature AlN buffer & LEEBI p-type GaN breakthroughs (`1985–1989`); Nichia begins GaN research (`1989`).* | Solid-State LED | `1969–73` GaN | **Built (Lab Sub-Step)** (`LedCampus` Ch. 2 GaN layers) | `jst-akasaki-2016`, `nobel-akasaki-rmp-2015` |
| **1989** | **Cree Commercial SiC Blue Indicator LED:** Dim silicon-carbide blue indicator (indirect-bandgap path, predating bright GaN). | Solid-State LED | `1969–73` | **Built (Lab Sub-Step)** (`LedCampus` Ch. 1 exhibit) | `cree-history-1989`, `doe-bto-commercialization-2017` |
| **1990–1992** | *No major consumer lamp-type launch recorded* (CFLs at ~1% U.S. share in 1991; Nichia two-flow MOCVD GaN R&D underway). | — | — | **No Invention Recorded** | `pnnl-cfl-america`, `nobel-nakamura-bio` |

---

### Era 5 · Blue/White Solid-State & General Lighting Era (1993–2013)

| Year / Span | Milestone & Tech Behind It | Branch | Unlocked By | Repo Status | Key Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Nov 1993** | **Bright High-Luminance Nitride Blue LED (Nichia; Akasaki, Amano, Nakamura):** Efficient ~450 nm InGaN/GaN emission announced in November 1993 (Nichia corporate history dates to late Nov 1993)—2014 Nobel Prize breakthrough. | Solid-State LED | `1985–89` GaN + `1989` SiC | **Built (3D Lab)** (`LedCampus` Ch. 2 Nitride Bench) | `nichia-history`, `nobel-nakamura-bio`, `nobel-akasaki-rmp-2015` |
| **1994–1995** | **Pure-Green Nitride LEDs & Spiral CFLs Reach Market:** High-luminance traffic/display LEDs + mass-manufactured helical spiral CFLs (~1995). | Solid-State / CFL | `Nov 1993` / `1981–1985` | **Not Built Yet** *(notes in `led-era.ts` & `cfl-era.ts`)* | `nichia-history`, `pnnl-cfl-america` |
| **1996–1997** | **Phosphor-Converted White LED (Nichia & Fraunhofer IAF):** Blue InGaN chip + yellow YAG phosphor down-conversion producing white light from one chip. | Solid-State LED | `Nov 1993` Bright Blue | **Built (3D Lab)** (`LedCampus` Ch. 3 White-Light Bench) | `nichia-history`, `fraunhofer-iaf-1997`, `doe-led-basics` |
| **1998–1999** | **Early High-Power 1 W White LEDs (HP / Lumileds era):** Hewlett-Packard introduced commercial 1 W high-power LED packages around 1998, bridging indicator dies toward higher-flux illumination. | Solid-State LED | `1996–1997` White LED | **Not Built Yet** | Compound Semiconductor / SSL history |
| **2000** | **DOE / Industry Packaged White-LED General-Lighting Push:** System engineering of array, driver, optics, and thermal heat sink. | Solid-State LED | `1998–1999` High-Power LED | **Built (3D Lab)** (`LedCampus` Ch. 4 Package Workshop) | `doe-ssl-overview-2013`, `doe-led-lamps` |
| **2001–2007** | *CFL national promotion (`2001+`) & gradual LED efficacy gains; no single landmark U.S. general-lighting benchmark replacement until 2008.* | — | — | **No Invention Recorded** | `pnnl-cfl-america` |
| **2008–2013** | **DOE Lighting Facts & L Prize 60 W Replacement (`2011` Award / `Apr 2012` Retail / `2013` 25,000 h Test):** 2011 pre-production entry cohort averaged `910 lm`, `9.7 W`, `93.4 lm/W`, `CRI 93`; 2012 retail Philips lamp reported `940 lm`, `10 W`, `94 lm/W`, `CRI 92` (later 2017 DOE summaries list `940 lm`, `CRI 93`, `<10 W`). | Solid-State LED | `2000` System Packaging | **Built (3D Lab)** (`LedCampus` Ch. 5–6 Photometry & Yard) | `doe-lprize-jan2012-entry`, `doe-lprize-jan2012-prod`, `doe-lprize-july2013-update` |

---

## 3. Stage-2 Implementation Status (Completed)

- **Node Classifications (`src/data/tech-tree.ts`):** 48 nodes classified as `'built-era'`, `'built-substep'`, or `'not-built'`, plus 14 `TECH_GAP_MARKERS` for explicit `"No Invention"` intervals. `'not-built'` milestones never block Campaign progression.
- **Real 3D Lab Task → Board Sync (`src/lib/lab-milestones.ts`):** Persistent `le-lab-milestones-v1` tracker wired into:
  - `MenloParkCampus.tsx` (`copper-leads-1879`, `cotton-thread-1879`) & `FilamentTrialsCard.tsx` (`bamboo-1880`)
  - `IncandescentCampus.tsx` (`pacz-1917`, `dumet-1912`, `tipless-1922`, `inside-frost-1925`)
  - `HidCampus.tsx` (`alumina-1958`), `CflCampus.tsx` (`cfl-paths-1976`), and `LedCampus.tsx` (`led-1969`, `led-1989`)
- **Animated Interactive Card & Hidden Sources (`TechNodeDrawer.tsx`):** Animated dossier showing `Built 3D Era` / `Lab Sub-Step` / `Not Built Yet` badges with **`Sources (N)`** collapsed behind a click toggle by default.
- **Hybrid Artwork (`TechNodeIcon.tsx`):** Combines generated `drafting-board-bg.jpg` and `led-wafer-emblem.jpg` with ornate brass SVG branch medallions and custom SVG schematics per node.
