# Edison 1879 Menlo Park Improvement Plan — v3

**Status:** Implemented in the 1879 game route. Every chapter begins with work on supplied materials. The Office and Technical Library share a searchable register of the records and recent workshop attempts.

**Relationship to v2:** Keep [V2](./EDISON-1879-IMPROVEMENTS-V2.md) as the earlier implementation snapshot and backlog. V2's first pass is marked complete, but some proposals remain open. V3 adds a source-led record and component-making loop for the existing 1879 campus. It does not replace V2 or copy its whole backlog. Implement the few shared V2 items once, in the order below.

**Scope:** Edison electric-light work and source records from 1879 only. Later-era content remains outside this plan.

## Research findings that constrain the design

| Place or work | What the sources support | What they do not establish |
| --- | --- | --- |
| Main Laboratory spare experiment room | After the separate brick Machine Shop was built, the former shop area in the Main Laboratory became additional experimental space. The room is part of the Main Laboratory, not a separate campus building. | The exact partition, benches, and whether this particular room hosted the game's current Trials activity. Keep those details labeled **Interpretive**. |
| Office and Technical Library | The late-1878 brick building had office work on the ground floor, including accounting, bookkeeping, and patent applications, and a technical library upstairs. Rutgers describes about 500 books and journals. | It was not a single archive shelf containing every experiment notebook. Edison said notebooks were placed around the laboratory; assistants drew and signed experiments. A daily laboratory record and project cost/time records are described as the office expanded in 1880. |
| Carbon Shed | Kerosene lamps were kept burning so soot could be collected from their glass chimneys for telephone carbon buttons. The available lampblack suggested a useful analogy: it could be rolled like wire and coiled like platinum, prompting renewed carbon-filament trials. | The shed was not a documented storage/display place for finished bulbs. It should supply a carbon sample, not house the player's bulb collection. |
| Carpenter Shed | The Henry Ford describes woodworkers making models, miscellaneous components, and patterns for metal castings. It also says gas-making machinery was housed there for laboratory Bunsen burners and, before electric lighting, illumination of the compound. | No source reviewed assigns the shed a particular December 1879 bulb component or a specific step in the lamp recipe. |
| Blacksmith Shed | Rutgers documents that the building existed during the laboratory's expansion. A 1930 local recollection says a blacksmith was working on an unspecified copper item at Menlo Park. | The recollection does not identify the item's purpose or a date tied to the 1879 lamp. The sources reviewed do not establish a blacksmith task tied to a particular bulb, lamp tool, or 1879 work order. Do not make it a required lamp-production station. |
| December lamp equipment and preparation | Kruesi’s shop order No. 302 calls for 50 more clamps on December 2. Nearby orders call for four additional glassblower tables with bellows and four wrought-iron carbonizing chambers. December 10–11 orders add a resistance instrument and 12 muffles. Batchelor requested 200 platinum clamps on December 15. The December 20 memorandum lists 100 lamp cups and 100 pairs of platinum clamps for the December 31 exhibition. | Each count belongs to its dated order or request. The exact making sequence, hand tools, and individual workers for every item remain uncertain. |

### Evidence labels

- **Documented:** the cited record supports the stated fact, date, material, or process.
- **Approximate:** nearby-period images or retrospective maps support a broad placement, not an exact December 1879 location.
- **Interpretive:** the game supplies a room, bench, tool, or hand action that a source does not fix precisely.
- **Simulated:** timings, values, or outcomes generated for play. Keep them visually separate from recorded measurements.

Apply labels to individual claims. A building may be documented while its in-game bench location remains interpretive.

## V3 implementation status

- [x] Office and Technical Library open the searchable 1879 lamp-work register. It separates source records from the player's local attempts and explains that it is a modern index, not a recovered Edison ledger.
- [x] The register includes the October 21 drawing and separate `43°` reading, overnight October 21–22 thread record, November 11 card samples, November 24 clamp-order reference, dated December equipment orders, and the December 31 artifact. Search covers dates, specimens/materials, results and outcome text.
- [x] The browser saves completed builds, failures, October replays and dated 1879 Filament Trials attempts. Simulated outcomes and any historical readings have separate labels in the register and report.
- [x] Chapter 4 separates the October 21 loop drawing and spiral failures from the straight-carbon tests. Chapter 5 fastens the thread to platinum wires before carbonizing the assembly, then replays the overnight cell-bank test.
- [x] The December recipe removes “carbonize between cards” and the December 6 thin-glass operation. Those remain separate dated records. The November 24 clamp order is represented by an interpretive fixture because its referenced drawing was not located.
- [x] Chapters 1–3 include winding the documented platinum or platinum-iridium spiral. Chapters 2–3 include assembling the thermal shunt from the patent’s lever, expansion wire and movable contact. Each circuit test uses leads prepared from supplied copper wire.
- [x] Chapter 3 includes the patented method for mixing a magnesia and iridium charge. The other September notebook choices use issued charges with their own source note.
- [x] The December build uses the platinum screw-clamp pair issued by the Machine Shop. The work orders record the clamps and the surviving lamp shows their use. The fabrication method remains unresolved. Carpenter Shed notes describe models, patterns and gas-making context. Blacksmith Shed stays inspect-only for lamp work.
- [x] Carbon Shed remains a lampblack collection point; visitor-built bulbs are not stored there as a historical practice.
- [x] Verified and linked the November 24 paper-cutting-clamp order and the December 2 order for 50 more clamps in the shop order book. The November 30 sketch is a separate, struck-through proposal.
- [x] Located and linked the *New York Sun* front-page account of the Bristol-board horseshoe. The photographed issue is dated December 23, 1879.
- [ ] Locate the drawing referenced by the November 24 order. A separate December 22 *Sun* account remains unverified.

**Verification:** The campaign tests check sourced preparation, order dependencies, stock consumption and reachability across all six chapters. Chromium checks covered the guided winding and lead-making steps, the complete October and December builds, saving outcomes across a reload, downloading a report, and keeping 1879 controls out of later workshops.

Operational limit: the local run log is capped at 100 entries and is not synced across devices.

## Recommended experience

### 1. Read a dated work record

At the Office, open a 1879 lamp-work register: a searchable game index of the 1879 Edison and electric-light records already used in the campaign. Filter by date, specimen, material, and result. Each entry shows the source, what it records, and which details are modeled for play.

The register is a modern visitor-facing index, not a claim that Edison kept one master ledger on the Office desk. Keep the physical story distinct:

- **Office, ground floor:** show the documented office functions and the project's administrative recordkeeping context.
- **Technical Library, upper floor:** show a small, curated set of lamp-related technical references, representing the documented books and journals rather than reproducing all 500 volumes.
- **Laboratory benches:** place the experiment notebook in context, since notebooks were kept around the laboratory and experiments were drawn and signed by assistants.

Use the existing Campus Records, Lamp works notebook, and experiment-report surfaces as the entry points; extend them rather than adding a parallel history system.

### 2. Choose one historically dated specimen recipe

Recipes stay separate so the game never combines a filament, reading, or result from different dates into a fictional lamp:

1. **7–21 October — carbon spiral work and related carbon trials.** The October 21 facsimile includes a loop-shaped specimen attached to two leads whose material is unidentified. Batchelor describes spiral junction failures, then a straight carbon piece that broke while heating and released yellow oil and white smoke. He heated a second straight piece in stages, finished it over a flame, and tested it in vacuum. It gave a `43°` deflection on nine cells.
2. **21–22 October overnight — straight cotton-thread breakthrough (sources differ on the date).** Rutgers dates the experiment to the early morning of October 22 and describes the breakthrough as October 21–22; some later accounts give October 21. Show the dated October 22 notebook entry alongside the range. Use straight thread attached to platinum wires, carbonized in a closed chamber, then tested in an evacuated bulb. Preserve the recorded 18-cell test, `113 Ω` initial and about `140 Ω` later resistance, and 13½-hour run as historical values.
3. **December 31 — Bristol-board demonstration lamp.** Cut the single-arch horseshoe form, carbonize it in the documented chamber/muffle context, mount it with platinum clamps, enclose it in blown glass, evacuate and seal it, and fit the contacts/holder. The November notebook documents carbonizing some card samples between cards, but the sources reviewed do not establish that exact support method for the December 31 lamp; do not present it as that specimen's documented recipe. The December 6 thinner-glass entry concerns lamps 137–140; keep it as a separate dated trial, not a required step in the December 31 build.

The player may repeat a recipe. A visitor-created alternate material or timing is recorded as a **Simulated trial**, never silently promoted to a historical Edison specimen.

### 3. Make parts from stock using reusable station tools

The existing `Order` model consumes stock and creates parts at reusable stations. The player can open **How the parts are made** in each chapter to see the source for a preparation step. The scene represents workshop actions at playable scale.

- Wind platinum wire into a spiral in the guided tutorial. The August 1879 paper records winding the wire and securing it to clamping posts. The March 1879 draft describes coiling platinum-iridium wire for an experimental lamp. [Edison’s platinum paper](https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1796_AAASpaper_plat_linked.pdf#page=2) · [March vacuum-lamp draft](https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1695_Vacuum_Mar1879_linked.pdf#page=2)
- Prepare external copper test leads by cutting lengths from supplied wire and forming the ends for binding posts. The connection illustrates period practice. Platinum lead-ins belong to the lamp itself. [Franklin L. Pope on binding-post connections](https://www.telegraph-history.org/pope-articles/)
- Assemble the regulator with its lever, expansion wire and movable contact. The oxide chapter also offers the patented magnesia mixture with finely divided iridium. The September notebook establishes the other oxides used in the comparison. [Edison’s regulator patent](https://patents.google.com/patent/US214636A/en) · [Edison’s refractory burner patent](https://patents.google.com/patent/US219628A/en) · [September 24 notebook](https://archive.org/details/edisonmicrofilm33/page/n593/mode/1up)
- Form and attach straight carbon to wires or roll and wind a tarred-lampblack spiral for its separate trial. For the overnight recipe, prepare a length of Coats thread, attach it to platinum wires, then carbonize it. [Batchelor’s October 21 notebook](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf#page=2) · [October 22 notebook](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf)

| Player makes or prepares | Station/equipment to use | Historical basis and limit |
| --- | --- | --- |
| Bristol-board horseshoe or thread specimen | Filament bench for cutting the paper or preparing the thread | Kruesi’s November 24 order No. 295 calls for a paper-cutting clamp and refers to a drawing. Batchelor’s November 30 sketch is a separate, struck-through proposal. The finished horseshoe and the thread preparation have their own sources. |
| Carbonized filament | Reusable wrought-iron carbonizing chamber and muffle at the filament work area | December orders establish chambers and muffles. A November notebook entry documents card samples carbonized between cards; that method is not specifically tied to the December 31 lamp. October notebook outcomes and December carbonization remain separate recipes. The UI may compress time but must preserve source measurements. |
| Glass stem and envelope | Glass House workbench with glassblower table, bellows, glass stock, heat, and blowpipe | The work of a Menlo Park lamp-blower and the December glassblower-table order are documented. Exact hand motions and bench placement are reconstructed. |
| Platinum clamp pair | Machine Shop stock, then the laboratory assembly bench | The December orders establish the supply of clamps. The December 31 artifact shows platinum screw clamps gripping the filament. The fabrication technique remains unverified. |
| Assembled lamp | Laboratory assembly surface; join the stem, carbon, clamps, and globe while leaving the exhaust path open | The lamp and its component relationships are supported by the patent, records, and surviving demonstration lamp. The exact in-game jig is reconstructed. |
| Evacuated, sealed lamp | Laboratory vacuum apparatus and heat for sealing the exhaust tip | Vacuum experiments and the sealed tip are documented; the exact pump used for the December specimen is uncertain. Reuse the existing vacuum mechanic and V2's planned pump improvements without claiming an exact machine match. |
| Recorded test result | Test bench with resistance-measuring instrument and the dated cell/galvanometer setup for that specimen | A carbon-resistance instrument was ordered in December; October records describe their own cell counts and readings. Do not substitute simulated voltage for a historical cell count. |

Tools and fixtures stay at their stations and are reused. The player consumes stock to make parts, not a hammer, jig, muffle, pump, or glassblower's bench for every bulb. The shop can have a one-time equipment setup/inspection step based on the December work orders; the game should not ask the player to forge equipment in the Blacksmith Shed without evidence.

### 4. Test, record, and revisit each attempt

After testing, the register and report save the specimen or chapter, outcome, notes and source links. Historical measurements appear under their own label alongside the visitor’s simulated results.

The Office register is the return-visit index; it does not claim the original lamps were stored there. If a physical specimen display is retained, keep it at the test area and label it a visitor portfolio/reconstruction. The Carbon Shed holds soot samples and their source context, not finished lamps.

Use the existing `Notebook & report` and `buildExperimentReport()` pathway where possible. The report addition is already listed in the V2 backlog; add only the 1879 lamp fields needed to make repeated runs inspectable. Keep the saved ledger scoped to this era and the user's own attempts.

## Building roles in the 1879 loop

| Building/room | Planned player value | Guardrail |
| --- | --- | --- |
| Office | Search and revisit the source-linked 1879 lamp register; inspect documented office recordkeeping. | Explain that the game's consolidated register is an index, not a recovered 1879 master ledger. |
| Technical Library | Browse the small source set that informs 1879 Edison lighting work. | Treat it as a reference library, not the physical home of every notebook. |
| Main Laboratory upper hall | Assemble, evacuate, seal, and test lamps at reconstructed workstations. | The function of the lab is documented; exact bench placement is not. |
| Main Laboratory spare experiment room | Keep optional, source-linked material trials here. The room represents the former shop area reused for experimental space. | Label the partition and the current trial table as interpretive; do not call this a separate shed. |
| Glass House | Shape the glass stem and envelope for the chosen specimen. | Attribute glassblowing to the documented lamp-blower role; label exact station/tools as reconstructed where needed. |
| Machine Shop | Issue stock, execute dated work orders, and make or maintain documented apparatus and ordered lamp hardware. | Use the December orders as the evidence. Do not move machine-shop work to the Blacksmith Shed. |
| Carbon Shed | Collect/inspect lampblack from kerosene-lamp chimneys for the October carbon-material story. | This is a material-supply interaction, not the December Bristol-board recipe and not a finished-bulb gallery. |
| Carpenter Shed | Show the documented model/pattern-making and gas-making context; a small inspection interaction can explain its relationship to experimental work and Bunsen burners. | No source reviewed ties a specific carved model or wooden lamp part to the December lamp. Keep any action optional and labeled reconstructed. |
| Blacksmith Shed | Keep the structure visible and let visitors inspect its evidence note, including the later recollection of unspecified copper work. | Existence and general blacksmith activity are supported, but a specific bulb-related use is not. No mandatory task, forged lamp component, or claimed tool origin until a source establishes one. |

## Relationship to the V2 backlog and implementation order

| V2 item | V3 treatment |
| --- | --- |
| Chapter 4 staged carbon bake and nine-cell test | Reuse the completed work and its source-locked values. Do not duplicate or rewrite the historical result. |
| Planned Carbon Shed soot harvest | V3 defines it narrowly as a source-linked lampblack sample for carbon trials. It does not become a finished-lamp storage system. |
| Planned two-stage vacuum | Reuse the existing two-stage route in the V3 lamp build; do not create a second pump model. |
| Planned muffle weighting and thin-glass work | Keep weighted carbonization in the December recipe. Keep the December 6 thinner-glass trial in the register because the record concerns lamps 137–140, not the December 31 demonstration lamp. |
| V2 report, other trials, visuals, progression polish | Reuse where useful, but unrelated V2 backlog items do not block the archive or the new build loop. |

Implemented sequence and remaining follow-up:

1. **Records pass — implemented:** source-linked chronology/search, the Office/Library entry point, dated building notes, and a browser-local run log in the existing notebook report.
2. **Reusable equipment pass — implemented.** The benches, chamber and muffle, glassblowing equipment and vacuum apparatus stay at their stations.
3. **Recipe pass — implemented.** Every chapter prepares at least one component from supplied material. The December recipe cuts the Bristol-board form and uses issued clamps. The October cotton thread is carbonized with its platinum wires attached.
4. **Results pass — implemented.** The register and report show completed builds, failures, the October thread replay and dated 1879 Filament Trials as browser-local summaries.
5. **Building pass — implemented:** Carbon Shed supplies lampblack, Carpenter Shed explains documented models/patterns/gas machinery, and Blacksmith Shed stays inspect-only for lamp making.

The shared order and station types supply the 1879 recipe. The Menlo campaign defines its own stock, dependencies and work results.

## Acceptance checks for implementation

- A player can wind the platinum filament and make the external copper leads before collecting them. The December route makes the paper form and glass parts, mounts them with shop-issued clamps, and saves the test outcome.
- The 7–21 October carbon trials, 21–22 October overnight thread breakthrough, and December 31 Bristol-board lamp remain distinct in materials, forms, cell counts, values, and evidence links.
- Recorded results are shown as **Historical**; compressed timings and visitor-generated outcomes are shown as **Simulated**; uncertain tools, bench positions, and hand actions are shown as **Interpretive**.
- Logged failed and successful player outcomes remain reviewable from the Office register/report. No player bulb is placed in the Carbon Shed as a purported historical practice.
- The office/library explains notebook placement and the distinction between office records and technical reference books.
- The Carbon Shed has the soot role; the Carpenter Shed has documented carpentry/gas context; the Blacksmith Shed adds no unsupported lamp-production claim.
- Reused tools remain in place between builds; only stock and made components move through work orders.
- The game identifies the period source for each added craft action. It records lamp-specific evidence where the sources identify the specimen.

## Sources

- [Rutgers Edison Papers — Expanding the Laboratory](https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory) — additional experimental space, office/library, small sheds, and Carbon Shed soot collection.
- [Rutgers Edison Papers — Operating the Laboratory](https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/operating-the-laboratory) — notebooks around the lab, signed experiment records, office daily records, project costs, and timesheets.
- [Rutgers Edison Papers — The Carbon-Filament Lamp](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp) — lampblack source and its relation to October carbon-filament experiments.
- [Rutgers Edison Papers — Batchelor's October 21 notebook entry (Doc. 1830), drawing](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf#page=1) — loop-shaped specimen attached to two leads; the page does not identify it as Bristol board.
- [Rutgers Edison Papers — Batchelor's October 21 notebook entry (Doc. 1830), straight-carbon test](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1830_CarbonSpirals_10-21-79_linked.pdf#page=2) — separate specimen, staged heating, final flame and the nine-cell `43°` reading.
- [Rutgers Edison Papers — Batchelor's October 22 notebook entry (Doc. 1831)](https://edison.rutgers.edu/images/archive/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf) — straight cotton-thread experiment and the recorded 18-cell values.
- [Rutgers TAEM Reel 33 — November 11 carbon-card notes](https://archive.org/details/edisonmicrofilm33/page/n621/mode/1up) — horseshoe/card experiments, including the note that some samples were carbonized between cards.
- [Rutgers TAEM Reel 33 — December 6–8 lamp notes](https://archive.org/details/edisonmicrofilm33/page/n658/mode/1up) — weighted carbonizing-muffle tests and glass work.
- [Rutgers Edison Papers — Kruesi's December 20, 1879 memorandum and notes (Doc. 1867)](https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1867_Kruesi_NewYear_exhibit_linked.pdf#page=2) — lamp cups, platinum clamps, glassblower tables, carbonizing chambers, resistance instrument, and muffles.
- Order No. 295 on November 24 calls for a paper-cutting clamp and refers to a drawing. [Menlo Park shop order book, p. 193](https://archive.org/details/edisonmicrofilm90/page/n776/mode/1up)
- No. 299 orders 50 pairs of lamp clamps on November 27. No. 300 contains Batchelor’s struck-through proposal for a paper-cutting clamp with screws on November 30. [Menlo Park shop order book, p. 195](https://archive.org/details/edisonmicrofilm90/page/n777/mode/1up)
- No. 302 orders 50 more clamps on December 2. Nos. 304–305 order the glassblower tables and carbonizing chambers. [Menlo Park shop order book, p. 197](https://archive.org/details/edisonmicrofilm90/page/n778/mode/1up)
- The front-page report describes glowing charred-paper horseshoes and refers to Bristol board. [The Sun, December 23, 1879](https://www.rarenewspapers.com/newspaper/731195-edison-invents-his-famous-electric-lamp)
- [David Trumbull Marshall — *Boyhood Days in Old Metuchen* (1930), recollection of Menlo Park](https://jhalpin.com/metuchen/history/boy37.htm) — later account of a working blacksmith and an unidentified copper item; it does not connect that work to the 1879 lamp.
- [The Henry Ford — Menlo Park Library](https://www.thehenryford.org/collections/explore/artifact/273427?AssetId=THF812224) — office, bookkeeping/patents, technical library, and late-1878 building date.
- [The Henry Ford — Menlo Park Carpentry Shop](https://www.thehenryford.org/collections/explore/artifact/121781) — models, components, casting patterns, and gas-making machinery.
- [The Henry Ford — Menlo Park Machine Shop](https://www.thehenryford.org/collections/explore/artifact/235955) — machine-shop prototyping and John Kruesi's role.
- [Smithsonian — Edison incandescent lamp patent, U.S. Patent 223,898](https://americanhistory.si.edu/lighting/history/patents/ed_inc.htm) and [Rutgers patent listing](https://edison.rutgers.edu/research/edison-s-patents/patent-listing) — the application was executed November 1, filed November 4, and granted January 27, 1880; its drawing and claims concern spiral forms, not the December Bristol-board demonstration lamp.
- [Smithsonian — Inventing Edison's Lamp](https://americanhistory.si.edu/lighting/scripts/s19b.htm) — notebook practice, 1879 evacuation-apparatus drawing, and the 1880 winter sketch of the compound.
- [Smithsonian — December demonstration lamp](https://americanhistory.si.edu/lighting/c_choice/choice1a.htm) — surviving Bristol-board filament and platinum screw clamps.

## Unresolved evidence limits

The exact November 24 clamp design, the December 22 *New York Sun* account, and specific blacksmith work for the December lamp remain unverified. The November 24 order’s neighboring illustration is for wooden lamp stands and platinum contacts. The Smithsonian artifact establishes the Bristol-board horseshoe and platinum screw clamps used for the demonstration. Exact workstation placement remains interpretive.
