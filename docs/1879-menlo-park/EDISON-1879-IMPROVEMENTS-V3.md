# Edison 1879 Menlo Park Improvement Plan — v3

**Status:** Proposed design; no implementation changes are included in this document.

**Relationship to v2:** Keep [V2](./EDISON-1879-IMPROVEMENTS-V2.md) as the earlier implementation snapshot and backlog. V2's first pass is marked complete, but some proposals remain open. V3 adds a source-led record and component-making loop for the existing 1879 campus. It does not replace V2 or copy its whole backlog. Implement the few shared V2 items once, in the order below.

**Scope:** Edison electric-light work and source records from 1879 only. Later-era content remains outside this plan.

## Research findings that constrain the design

| Place or work | What the sources support | What they do not establish |
| --- | --- | --- |
| Main Laboratory spare experiment room | After the separate brick Machine Shop was built, the former shop area in the Main Laboratory became additional experimental space. The room is part of the Main Laboratory, not a separate campus building. | The exact partition, benches, and whether this particular room hosted the game's current Trials activity. Keep those details labeled **Interpretive**. |
| Office and Technical Library | The late-1878 brick building had office work on the ground floor, including accounting, bookkeeping, and patent applications, and a technical library upstairs. Rutgers describes about 500 books and journals. | It was not a single archive shelf containing every experiment notebook. Edison said notebooks were placed around the laboratory; assistants drew and signed experiments. A daily laboratory record and project cost/time records are described as the office expanded in 1880. |
| Carbon Shed | Kerosene lamps were kept burning so soot could be collected from their glass chimneys. Lampblack was already useful in telephone carbon buttons; its ready availability prompted Edison to try carbon again for lamp filaments. | The shed was not a documented storage/display place for finished bulbs. It should supply a carbon sample, not house the player's bulb collection. |
| Carpenter Shed | The Henry Ford describes woodworkers making models, miscellaneous components, and patterns for metal castings. It also says gas-making machinery was housed there for laboratory Bunsen burners and, before electric lighting, illumination of the compound. | No source reviewed assigns the shed a particular December 1879 bulb component or a specific step in the lamp recipe. |
| Blacksmith Shed | Rutgers documents that the building existed during the laboratory's expansion. A 1930 local recollection says a blacksmith was working on an unspecified copper item at Menlo Park. | The recollection does not identify the item's purpose or a date tied to the 1879 lamp. The sources reviewed do not establish a blacksmith task tied to a particular bulb, lamp tool, or 1879 work order. Do not make it a required lamp-production station. |
| December lamp equipment and preparation | Rutgers' edition of the December 20, 1879 memorandum records 100 lamp cups and 100 pairs of platinum clamps for the December 31 exhibition. Its notes cite December 2 orders for glassblower tables with bellows and wrought-iron carbonizing chambers; December 10–11 orders for a carbon-resistance instrument and muffles. | The precise making sequence, hand tools, and individual workers for every item are not recorded in that memorandum. Present the source-backed order and output; label any hands-on fabrication animation as a reconstruction. |

### Evidence labels

- **Documented:** the cited record supports the stated fact, date, material, or process.
- **Approximate:** nearby-period images or retrospective maps support a broad placement, not an exact December 1879 location.
- **Interpretive:** the game supplies a room, bench, tool, or hand action that a source does not fix precisely.
- **Simulated:** timings, values, or outcomes generated for play. Keep them visually separate from recorded measurements.

Apply labels to individual claims. A building may be documented while its in-game bench location remains interpretive.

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

1. **21 October — lampblack/tar carbon spiral trials.** Use only for the documented spiral work and its staged or failed heating paths. The existing Chapter 4 bake and its recorded `43°` test result remain source-locked.
2. **22 October — straight cotton-thread specimen.** Use straight thread attached to platinum wires, carbonized in a closed chamber, then tested in an evacuated bulb. Preserve the recorded 18-cell test and resistance readings (`113 Ω` initially, about `140 Ω` later) as historical values.
3. **December 31 — Bristol-board demonstration lamp.** Cut the single-arch horseshoe form, carbonize it between cards, mount it with platinum clamps, enclose it in blown glass, evacuate and seal it, and fit the lamp's contacts/holder as the December record and artifact support.

The player may repeat a recipe. A visitor-created alternate material or timing is recorded as a **Simulated trial**, never silently promoted to a historical Edison specimen.

### 3. Make parts from stock using reusable station tools

The current December order starts with some ready-to-use items in `NEW_SHIFT` (including leads, clamps, contact strips, and cord). V3 should replace those handoffs with raw-stock work orders where the sources support a real transformation. Where the fabrication method is undocumented, show the item as shop stock or a simplified, explicitly interpretive shop task; do not invent a named historical tool or forge procedure. The existing `Order` model already supports work steps that consume inputs (`remove`) and create parts (`output`) at a station. Reuse that path for 1879 recipes; keep tools as reusable station props instead of adding a portable tool inventory.

| Player makes or prepares | Station/equipment to use | Historical basis and limit |
| --- | --- | --- |
| Bristol-board horseshoe or thread specimen | Filament bench; a cutting surface/jig for board and a loading fixture for thread | The Bristol-board form and carbonized thread are documented. The exact cutting tool/jig is not established; label that prop **Interpretive**. |
| Carbonized filament | Reusable wrought-iron carbonizing chamber and muffle at the filament work area | The December shop orders establish the chamber and muffles. October notebook outcomes and December carbonization remain separate recipes. The UI may compress time but must preserve source measurements. |
| Glass stem and envelope | Glass House workbench with glassblower table, bellows, glass stock, heat, and blowpipe | The work of a Menlo Park lamp-blower and the December glassblower-table order are documented. Exact hand motions and bench placement are reconstructed. |
| Platinum clamps, lamp cups, and contact pieces | Machine Shop work order and reusable shop fixtures; raw metal stock becomes the ordered pieces | The December memorandum records the quantities and items. It does not specify the exact hand tools or a blacksmith-shed assignment. Keep detailed fabrication gestures **Interpretive**. |
| Assembled lamp | Laboratory assembly surface; join the stem, carbon, clamps, and globe while leaving the exhaust path open | The lamp and its component relationships are supported by the patent, records, and surviving demonstration lamp. The exact in-game jig is reconstructed. |
| Evacuated, sealed lamp | Laboratory vacuum apparatus and heat for sealing the exhaust tip | Vacuum experiments and the sealed tip are documented; the exact pump used for the December specimen is uncertain. Reuse the existing vacuum mechanic and V2's planned pump improvements without claiming an exact machine match. |
| Recorded test result | Test bench with resistance-measuring instrument and the dated cell/galvanometer setup for that specimen | A carbon-resistance instrument was ordered in December; October records describe their own cell counts and readings. Do not substitute simulated voltage for a historical cell count. |

Tools and fixtures stay at their stations and are reused. The player consumes stock to make parts, not a hammer, jig, muffle, pump, or glassblower's bench for every bulb. The shop can have a one-time equipment setup/inspection step based on the December work orders; the game should not ask the player to forge equipment in the Blacksmith Shed without evidence.

### 4. Test, record, and revisit each attempt

After testing, add a result entry to the player's 1879 work register with the chosen recipe, stock/material, completed operations, source-backed values, and outcome. Keep historical measurements and player simulation fields separate. Preserve both successful and failed runs for later review.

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
| Planned two-stage vacuum | Coordinate once with the V3 lamp route. Implement the V2 vacuum improvement before or as part of the first full V3 build; do not create a second pump model. |
| Planned muffle weighting and thin-glass work | Coordinate with the December recipe. Use the same dated notebook facts and mark compressed heat/time as simulated. |
| V2 report, other trials, visuals, progression polish | Reuse where useful, but unrelated V2 backlog items do not block the archive or the new build loop. |

Recommended sequence:

1. **Records pass:** extend `menlo-evidence.ts`, `MenloRecords`, and the existing `Notebook & report` with source-linked 1879 entries and the evidence labels above.
2. **Reusable equipment pass:** make the December shop orders visible and usable at stations. Implement shared V2 vacuum/muffle dependencies once.
3. **Recipe pass:** add 1879-specific raw-stock transformations in `menlo-campaign.ts` (reusing the `Order` types and work animation from `factory-work.ts`), preserve the three dated recipes, and adjust the 1879 initial inventory so documented components are made or explicitly issued as shop stock. Do not change shared `ORDERS`/`NEW_SHIFT` defaults used by other campus routes.
4. **Results pass:** append successful and failed visitor runs to the existing 1879 report/history path so they can be revisited without changing other eras' state.
5. **Building pass:** replace the Carbon Shed's generic display with soot-source interaction; give the Carpenter Shed evidence-backed context; leave the Blacksmith Shed inspect-only until a source supports a more specific activity.

Likely code touchpoints are `menlo-evidence.ts`, `MenloHud.tsx` (`MenloRecords`), `MenloPropCard.tsx`, `MenloScene.tsx`, `menlo-campaign.ts`, `menlo-scenario.ts`, `menlo-layout.ts`, the shared `Order` definitions/animations in `factory-work.ts`, `MenloParkCampus.tsx`, `src/lib/experiment-report.ts`, and the existing 1879 campaign/store tests. Keep recipe changes inside the Edison 1879 route and shared report code; do not alter later-era campus behavior.

## Acceptance checks for implementation

- A player can start from raw stock, use reusable period-supported station equipment, make a dated lamp component, assemble it, test it, and see a saved result.
- The October 21, October 22, and December 31 specimens remain distinct in materials, forms, cell counts, values, and evidence links.
- Recorded results are shown as **Historical**; compressed timings and visitor-generated outcomes are shown as **Simulated**; uncertain tools, bench positions, and hand actions are shown as **Interpretive**.
- Failed and successful player runs remain reviewable from the Office register/report. No player bulb is placed in the Carbon Shed as a purported historical practice.
- The office/library explains notebook placement and the distinction between office records and technical reference books.
- The Carbon Shed has the soot role; the Carpenter Shed has documented carpentry/gas context; the Blacksmith Shed adds no unsupported lamp-production claim.
- Reused tools remain in place between builds; only stock and made components move through work orders.
- Regression coverage includes the new component recipes, result history, and preserved behavior in non-1879 eras.

## Sources

- [Rutgers Edison Papers — Expanding the Laboratory](https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory) — additional experimental space, office/library, small sheds, and Carbon Shed soot collection.
- [Rutgers Edison Papers — Operating the Laboratory](https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/operating-the-laboratory) — notebooks around the lab, signed experiment records, office daily records, project costs, and timesheets.
- [Rutgers Edison Papers — The Carbon-Filament Lamp](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp) — lampblack source and its relation to October carbon-filament experiments.
- [Rutgers Edison Papers — Kruesi's December 20, 1879 memorandum and notes (Doc. 1867)](https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1867_Kruesi_NewYear_exhibit_linked.pdf#page=2) — lamp cups, platinum clamps, glassblower tables, carbonizing chambers, resistance instrument, and muffles.
- [David Trumbull Marshall — *Boyhood Days in Old Metuchen* (1930), recollection of Menlo Park](https://jhalpin.com/metuchen/history/boy37.htm) — later account of a working blacksmith and an unidentified copper item; it does not connect that work to the 1879 lamp.
- [The Henry Ford — Menlo Park Library](https://www.thehenryford.org/collections/explore/artifact/273427?AssetId=THF812224) — office, bookkeeping/patents, technical library, and late-1878 building date.
- [The Henry Ford — Menlo Park Carpentry Shop](https://www.thehenryford.org/collections/explore/artifact/121781) — models, components, casting patterns, and gas-making machinery.
- [The Henry Ford — Menlo Park Machine Shop](https://www.thehenryford.org/collections/explore/artifact/235955) — machine-shop prototyping and John Kruesi's role.
- [Smithsonian — Edison incandescent lamp patent, U.S. Patent 223,898](https://americanhistory.si.edu/lighting/history/patents/ed_inc.htm) — carbon materials tried and the December Bristol-board horseshoe form.
- [Smithsonian — Inventing Edison's Lamp](https://americanhistory.si.edu/lighting/scripts/s19b.htm) — notebook practice, 1879 evacuation-apparatus drawing, and the 1880 winter sketch of the compound.
- [Smithsonian — December demonstration lamp](https://americanhistory.si.edu/lighting/c_choice/choice1a.htm) — surviving Bristol-board filament and platinum screw clamps.

## Unresolved evidence limits

The sources reviewed do not establish the Blacksmith Shed's specific contribution to the December 1879 lamp, the exact tools used to cut every filament or shape every clamp, or the precise interior position of every workstation. The plan therefore keeps those facts open. If later primary evidence does not resolve them, the game should leave the task out or label it as a reconstruction rather than present it as history.
