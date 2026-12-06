# LED General Lighting Era Research and Implementation Brief

**Research updated:** 5 December 2026<br>
**Timeline marker:** 2000<br>
**In-game history span:** 1962–2013, with the product campaign focused on 1989–2012 and a dated L Prize test follow-up in 2013<br>
**Proposed title:** LED General Lighting<br>
**Proposed setting:** an interpretive solid-state-lighting research and test campus centered on Nichia’s documented blue-to-white LED work in Anan, Tokushima Prefecture; the exact historic laboratory is unverified
**Site-plan status:** Sources identify Nichia and its research milestones, but this research pass did not find a dated floor plan for the relevant LED laboratory. The campus layout must be presented as a reconstruction, not Nichia’s recovered floor plan.

## Recommendation

Keep the gateway date at **2000** and name the entry **LED General Lighting**. In DOE’s 2013 overview, 2000–2012 is a named general-lighting phase, and 2000 marks a DOE/private-industry effort to improve packaged white LEDs. Treat that span as DOE’s periodization, not a hard boundary for LED history or adoption. Keep the **1962 visible-red LED** as the opening event in the game’s history; the gateway presents one primary year, while the in-game chronology covers earlier emitter research through the 2012 retail product and the 2013 L Prize test follow-up. [DOE solid-state lighting timeline](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4)

This is a distinction between milestones, not a claim that LEDs began in 2000. Visible red LEDs appeared in 1962; GaN-based blue/violet electroluminescence and early devices were reported around 1971–1973; a low-output SiC blue indicator LED reached commercial use in 1989; Nichia announced a bright blue nitride LED in 1993; and phosphor-converted white LEDs were developed in parallel by Nichia and Fraunhofer IAF in the mid-1990s. Nichia commercialized its blue-plus-YAG white LED in 1996. Broad general-lighting development followed. [DOE lighting history](https://www.energy.gov/articles/history-light-bulb), [Nobel lecture review](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139), [Cree LED history](https://www.cree-led.com/company/about-cree-led-es/), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html), [Fraunhofer IAF 1997 release](https://idw-online.de/de/news?id=4122&print=1)

LED development also overlaps with fluorescent and HID lighting. The game should show the progression from indicator light to useful white light to general-lighting products without implying that CFLs or HID lamps disappeared when LEDs advanced. U.S. CFL market-entry dates vary between DOE sources, so the LED story should not depend on a single asserted CFL launch year. [DOE/PNNL CFL report](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/cfl_lessons_learned_web.pdf#page=12), [DOE lighting history](https://www.energy.gov/articles/history-light-bulb)

Use the **1879 Menlo Park UI** for a source-backed, step-by-step campaign with dated chapters, work objectives, results, and retryable interactions. Use the **HID campus UI** for a walkable map, dedicated rooms and benches, Campus Records, guided tour stops, photometric instruments, and persistent test state. The LED era should be one continuous campus with both patterns, not a Free Lab scene swap.

## Evidence rules

Track evidence at the level of each claim, not only each room:

| Label | Use it for | LED example |
| --- | --- | --- |
| **Historical** | A dated paper, patent, product sheet, institutional record, or company record directly supports the claim. | Holonyak and Bevacqua’s 1962 paper reports visible red emission from gallium-arsenide-phosphide junctions. |
| **Approximate** | A source supports the broad date, shape, or relationship but not the exact product revision or measurement. | A product display reconstructed from a general Nichia history rather than a dated specimen drawing. |
| **Interpretation** | The room, route, fixture placement, or assembly choreography is supplied for the game. | The proposed research-campus plan and the placement of a test bay beside a packaging bench. |
| **Simulated** | A value, animation, or outcome is an educational model rather than a measured historical test. | A live spectrum graph, blue-to-white phosphor animation, or compressed lifetime challenge. |

These labels follow the existing [`DataFlag`](../../src/data/types.ts) values (`historical`, `simulated`, `interpretation`) and the room-level evidence patterns in [`menlo-evidence.ts`](../../src/components/light-explorer/scene/menlo/menlo-evidence.ts) and [`hid-evidence.ts`](../../src/components/light-explorer/scene/hid/hid-evidence.ts). A product specification is historical only for the named product, date, and test source. A simulated visual should not be described as a measured spectrum or laboratory result.

## Historical chronology

The dates separate semiconductor demonstrations, product announcements, white-light development, public programs, and retail introduction. Those are different events.

| Date | Milestone | What it establishes | In-game treatment |
| --- | --- | --- | --- |
| **1907 · precursor** | H. J. Round reported electrically generated light from a silicon-carbide device. | Electroluminescence research predates modern indicator LEDs; this is context, not a commercially useful general-lighting lamp. [Nobel Prize background](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1) | Optional one-panel prehistory in Records. Do not use 1907 as the era marker. |
| **1962 · visible red LED** | Nick Holonyak Jr. and S. F. Bevacqua reported visible red light from GaAsP junctions at GE. | An early visible-light LED milestone. It emitted colored indicator light; it did not yet provide practical white room lighting. [Original paper](https://ieeemilestones.ethw.org/w/images/3/3c/Holonyak_CoherentVisibleLightEmissionFromGaAsPJunctions_APL1p82_1962.pdf#page=2), [DOE history](https://www.energy.gov/articles/history-light-bulb) | Start the in-game chronology with a small red indicator beside later lighting products. Explain that the LED and HID stories overlap from this point. |
| **1969–1973 · early GaN blue/violet work** | RCA and Stanford researchers including Herbert Maruska, Jacques Pankove, and colleagues reported GaN electroluminescence and early blue/violet GaN devices. Sources differ in how they date the first blue emitter versus the first current-injected MIS LED: blue electroluminescence was reported in 1971, while a Nobel lecture review dates the first Mg-doped blue/violet GaN MIS LED to 1973. | These were low-efficiency research devices, not bright or commercially practical general-lighting products. Do not collapse “blue emission,” “LED,” and “bright blue LED” into one first-ever claim. [National Academies review](https://www.nationalacademies.org/read/18279/chapter/5), [Nobel lecture review](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139), [Sarnoff Collection at TCNJ](https://embark.tcnj.edu/objects-1/info/385?query=Artist_Maker+%3D+%22427%22&sort=0) | Add a brief archival exhibit before the 1980s chapter; label dates and device definitions carefully. |
| **1985–1989 · nitride materials** | Akasaki and Amano’s group developed high-quality GaN using a low-temperature AlN buffer. Work on p-type GaN and device structures helped make efficient blue emission practical. Nichia installed MOCVD equipment and began GaN LED research in 1989. | The blue-light problem was materials and device engineering; the breakthrough involved several researchers and research paths. [Japan Science and Technology Agency](https://www.jst.go.jp/EN/achievements/research/isamu_akasaki2016.html), [Nobel history](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Use a research chapter that explains crystal growth, conductivity, and the active layer with a simplified cross-section. Avoid presenting one person as the sole inventor. |
| **1989 · low-output blue LED** | Cree commercialized a silicon-carbide blue LED used as an indicator. | Blue output existed before Nichia’s bright nitride LED, but this SiC product was a different material path and served indicator applications. [Cree company history](https://www.cree-led.com/company/about-cree-led-es/), [DOE commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=43) | Include as a short comparison in the origin exhibit. Do not label 1993 as the first blue LED without the qualifier “bright, high-luminance nitride blue LED.” |
| **29 November 1993 · bright blue LED** | Nichia announced a bright blue LED. Its Nobel-recognized research built on earlier GaN work by Akasaki and Amano and on Nakamura’s separate device and process advances. | A commercially important high-brightness milestone, not the first observation of blue electroluminescence. [Nobel biography](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/), [Nobel lecture review](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Main research breakthrough chapter: inspect a blue emitter, then compare its output with the earlier red and SiC examples. Any live output values are simulated. |
| **1994–1995 · colors and applications** | High-luminance blue-green and pure-green products expanded traffic-signal and display applications. | Early adoption included signals and displays as well as research toward white lighting. [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Optional exhibit or tour stop. Keep it secondary to the white-light story. |
| **1995–1997 · phosphor-converted white LEDs** | Nichia developed and commercialized a blue InGaN LED plus YAG-phosphor white LED in 1996. Fraunhofer IAF reported a related single-chip phosphor-converted white LED developed in parallel with Nichia; it received the Fraunhofer Prize in 1997. | Credit Nichia’s documented 1996 commercial milestone without claiming it was the only team to develop white LEDs. RGB mixing is a separate method. [Nobel lecture review](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139), [Fraunhofer IAF 1997 release](https://idw-online.de/de/news?id=4122&print=1), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html) | Core hands-on chapter: compare blue-only, blue-plus-phosphor, and RGB modes. Label the spectrum plot as an explanatory simulation unless using measured data for a named package. |
| **2000 · general-lighting push** | DOE and private industry began a concerted effort to improve packaged white LEDs for general illumination. | The milestone is system development and market preparation, not invention of the LED. [DOE SSL timeline](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4) | Use as the gateway marker and the transition from emitter research to integrated lamp engineering. |
| **Late 2008–2009 · performance verification** | DOE’s contemporaneous materials date the launch of its Quality Advocates / Lighting Facts effort to December 2008; DOE’s current Lighting Facts page says the program was created in 2009. | The launch date depends on which program milestone a source is describing. State the discrepancy rather than presenting one date as settled. [DOE LED Watch, 2010](https://www1.eere.energy.gov/buildings/ssl/pdfs/52_ledwatch_5.10.pdf#page=1), [DOE SSL Manufacturing Roadmap, 2013](https://www.energy.gov/sites/prod/files/2014/08/f18/ssl_manuf-roadmap_sept2013.pdf#page=102), [current DOE LED Lighting Facts page](https://www.energy.gov/cmei/ssl/led-lighting-facts) | Photometry chapter: compare a claim card with a measured product record. Do not invent a historical “failure” unless tied to an identified product. |
| **2008–2012 · L Prize and production lamp** | DOE launched the L Prize in 2008; Philips submitted its entry in late 2009, won in August 2011, and put the production lamp on retail shelves in 2012. The tested entry and production version have different measured values. | A public competition tested whether a high-quality LED product could replace a common incandescent form factor and meet performance requirements. [DOE commercialization report](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=47) | Show separate records for the 2011 tested entry and the 2012 production product. Keep the L Prize as a later historical exhibit, not as a Nichia product or a Nichia-campus event. |
| **2011–2013 · lifetime test follow-up** | The 25,000-hour requirement was part of the competition. The award followed 7,000 hours of data and a statistical prediction; the 200 test lamps passed 25,000 hours in April 2013. | An award-stage projection and a post-award completed test are different from the 2012 retail lamp’s rated average life. [DOE, 2013 test update](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/postings_07-02-13.pdf#page=1), [DOE/PNNL test report](https://www.energy.gov/sites/prod/files/LPrize_60W-LumenMaintTesting_2016.pdf#page=14) | Present the requirement, 2011 prediction, and 2013 result as three dated records; never put 25,000 tested hours on a 2012 production-spec card. |

### Timeline and wording rules

- Use **1962** for the early visible-red LED milestone. Do not imply this began general LED lighting.
- Include the early GaN blue/violet work of 1969–1973 with date labels that distinguish electroluminescence from current-injected LED demonstrations.
- Use **1989** for Cree’s low-output commercial SiC blue indicator LED. It is a separate path from the bright GaN/InGaN blue breakthrough.
- Use **1993** for Nichia’s high-brightness blue LED announcement. Avoid “first blue LED” without qualification.
- Use **1996** for Nichia’s commercial blue-plus-YAG-phosphor white LED milestone. Credit parallel Fraunhofer IAF development; avoid an unqualified claim that only one team developed white LEDs.
- Keep **2000** as the timeline marker for the general-lighting era. The current gateway card displays `era.year`; the game chronology carries the earlier origin events.
- Credit **Isamu Akasaki, Hiroshi Amano, and Shuji Nakamura** for the efficient blue LED breakthrough. Include Maruska, Pankove, and early GaN work as prior, inefficient research rather than conflating it with the high-brightness breakthrough.
- Describe CFL, HID, and LED development as overlapping. Do not make the timeline imply an abrupt replacement date.
- “LED general lighting” refers to a market and product-system transition. The LED device itself predates this phase by decades.

## Technical background for the interactive model

An LED emits light when current passes through a semiconductor junction. The semiconductor composition controls the emitted color. A white LED may use a phosphor to convert part of a blue or violet emitter’s light into longer-wavelength light, or combine red, green, and blue emitters. The 1996 Nichia device used a blue emitter and yellow YAG phosphor. [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html)

A general-lighting LED product is a system. DOE identifies the LED source or array, driver, standard base, optics, thermal design, mechanical components, and electrical components. LED packages are small and directional; optics can direct light efficiently. The driver and thermal path still matter, and product efficacy, color quality, optical distribution, cost, and lifetime depend on the complete lamp or luminaire rather than the chip alone. [DOE LED lamp overview](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps), [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [DOE solid-state lighting overview](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4)

Compared with fluorescent sources, LED products use a semiconductor light source and do not need a mercury discharge tube. White LEDs can turn on immediately and are inherently controllable; dimming compatibility still depends on the lamp driver and the external dimmer. Do not tell visitors that LED lamps produce no heat: heat management remains part of the package and fixture design. [Nobel Prize background](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1), [DOE LED basics](https://stage.energy.gov/cmei/ssl/led-basics), [DOE LED lamp overview](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps)

### Separate L Prize entry and retail-product records

The L Prize submission and the retail lamp are related but not identical product records. Keep the 2011 tested, pre-production entry separate from the 2012 production version. DOE’s January 2012 presentation gives both the award entry’s laboratory results and Philips’ production-product specifications; the May 2012 DOE/FEMP update also records the production product’s performance. [DOE/Philips January 2012 presentation, pp. 12, 23–24](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=12), [DOE May 2012 update, p. 6](https://www1.eere.energy.gov/femp/pdfs/ntwg_052012_rannels.pdf#page=6)

| Record | Supported values | How the game should present it |
| --- | --- | --- |
| **2011 award entry: pre-production test lamps** | DOE photometric testing of 200 samples reported an average of 910 lm, 9.7 W, 93.4 lm/W, 2727 K, and CRI 93. | A dedicated “tested entry” card. Label the numbers as the average result for the 200 tested units, not the production lamp. [DOE January 2012 presentation, p. 12](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=12) |
| **2012 retail production lamp** | DOE/Philips materials report 940 lm, 10 W, 94 lm/W, and CRI 92. DOE’s May 2012 update reports 2727 K; the January FAQ rounds the CCT to 2700 K. Philips described a 30,000-hour **rated average life**. | A separate “production lamp, 2012” card. Use the May slide’s 2727 K and label the FAQ’s 2700 K as its rounded figure if both appear. Identify 30,000 hours as rated average life, not the result of the L Prize 25,000-hour test. [DOE May 2012 update, p. 6](https://www1.eere.energy.gov/femp/pdfs/ntwg_052012_rannels.pdf#page=6), [DOE January 2012 FAQ, pp. 1–2](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/faqs_lprizewebinar_jan2012.pdf#page=2), [Philips presentation in DOE January webinar, pp. 23–24](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=23) |

Keep the competition’s lifetime rule and the test history in a separate chronology panel:

- **Requirement:** greater than 25,000 hours at L70/C95/B10, meaning at least 70% lumen maintenance with a specified confidence and population criterion. This is a prize requirement, not the production lamp’s rated average life. [DOE/PNNL test report, p. 14](https://www.energy.gov/sites/prod/files/LPrize_60W-LumenMaintTesting_2016.pdf#page=14)
- **Award-stage evidence:** when DOE awarded the prize in August 2011, the 200 entry lamps had completed 7,000 hours; DOE later reported an award-stage prediction of 97.1% lumen maintenance at 25,000 hours with 95% confidence. [DOE July 2013 retrospective](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/postings_07-02-13.pdf#page=1)
- **Updated projection:** the January 2012 webinar showed continued testing beyond 12,000 hours and a 99.3% projection at 25,000 hours. Keep it dated to that later test update. [DOE January 2012 presentation, p. 13](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=13)
- **Completed test:** the 200 test lamps passed 25,000 operating hours on April 29, 2013; DOE reported average lumen maintenance of 100% at that point. This is a post-award result for the test samples, not a 2012 retail specification. [DOE July 2013 test update](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/postings_07-02-13.pdf#page=1)

Later DOE summaries blur the records. The 2017 BTO commercialization profile reports 940 lm and 97 lm/W but gives no input wattage paired with that efficacy. A separate 2017 DOE L Prize impact summary pairs 940 lm with CRI 93 and 2727 K, then discusses the completed 25,000-hour test. Those figures combine details that contemporaneous materials report separately: the tested entry averaged 910 lm, 9.7 W, 93.4 lm/W, CRI 93, and 2727 K; the production lamp was listed at 940 lm, 10 W, 94 lm/W, and CRI 92. DOE never states that 940 lm and 9.7 W belong to the same product revision. The calculation 940 ÷ 9.7 ≈ 96.9 lm/W is plausible arithmetic, not a sourced specification. Do not display either later summary as a coherent product card unless a source establishes its revision and paired wattage. [DOE 2017 BTO profile](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=46), [DOE 2017 L Prize impact summary](https://www.energy.gov/sites/prod/files/2017/10/f38/rdimpactsummary_lprize.pdf#page=1)

The game can compare the production lamp’s 10 W input with the 60 W incandescent target as an illustration. It should not generalize this comparison to all CFLs or LED lamps. A CFL comparison requires a named, period-specific lamp with matching lumen and color data.

## Site and spatial evidence

Nichia’s official history documents its 1989 GaN LED research, 1993 high-luminance blue LED, and 1996 white LED. The company lists its headquarters in Anan, Tokushima Prefecture. This supports describing the story as Anan/Tokushima-based; it does not establish the exact 1990s laboratory building, room arrangement, workbench locations, or public access route. Fraunhofer IAF’s contemporary 1997 account describes parallel white-LED development. [Nichia history](https://www.nichia.co.jp/en/about_nichia/history.html), [Nichia company overview](https://www.nichia.co.jp/en/about_nichia/info.html), [Fraunhofer IAF 1997 release](https://idw-online.de/de/news?id=4122&print=1)

Use a compact **interpretive research campus** with stations chosen for the visitor path. Give it a clear Records note that room geometry and adjacency are reconstructed. Keep the later DOE L Prize event in the chronology or an off-site exhibit panel; it was a U.S. public-private competition and should not appear to have happened at Nichia.

| Proposed location | Visitor purpose | Evidence treatment |
| --- | --- | --- |
| **Arrival and origin gallery** | Show the 1962 visible red LED, early GaN blue/violet research devices, the 1989 SiC blue indicator, and the difference between colored indicator light and general illumination. | Historical dates; date/device labels distinguish research emission from practical products. Gallery and object placement are interpretive. |
| **Nitride research room** | Explain GaN crystal quality, p-type material, device layers, and the bright-blue milestone. | Milestones historical; simplified cutaway and interactive layer visualization simulated. Exact Nichia room is unverified. |
| **White-light bench** | Compare blue-only, blue-plus-phosphor, and RGB white-light approaches. | White conversion method documented; live spectra and visible blend are simulated unless tied to measured device data. |
| **Package and systems workshop** | Inspect the LED package, board, driver, thermal path, optics, diffuser, and base as a complete lighting product. | Generic LED lamp components documented by DOE; assembly order and room layout are interpretive. Keep the 1996 package separate from the 2012 A19 lamp. |
| **Photometric test bay** | Read input watts, lumens, efficacy, color temperature, and CRI for one named product. Record the result in a notebook. | L Prize product values documented; any interactive instrument, animation, and interpolation are simulated. |
| **Application yard** | Demonstrate directed light on a small target and show an optional roadway or display example. | Application class documented; fixture placement and illumination pattern are interpretive/simulated. |

Do not copy the Nela Park quadrangle, the 1879 Menlo Park building arrangement, or the Philips Terneuzen factory plan into this scene. Their architecture belongs to different sites and periods. Reuse the navigation and records behavior, while designing a visibly distinct modern research campus.

## Visitor flow and interaction design

The visitor enters from the gateway’s **2000 · LED General Lighting** card and sees an in-game chronology spanning **1962–2013**. The opening gallery establishes that visible LEDs existed by 1962; the campaign then follows the transition from colored indicator devices to bright blue, white, and general-lighting products, with the post-award lifetime test shown as a later record.

### Campaign chapters

| Chapter | Objective | Interaction and result |
| --- | --- | --- |
| **1. From indicator to illumination** | Distinguish the 1962 red LED and 1989 low-output SiC blue LED from later high-brightness white-light products. | Inspect the dated exhibits and compare the illustrative output. Explain that this exhibit is a scale/story comparison, not a historical photometric test. |
| **2. Make a bright blue emitter** | Understand why high-quality GaN, p-type material, and device structure mattered. | Inspect or arrange the layers in a simplified cross-section, then reveal the 1993 bright-blue milestone. Do not ask visitors to reproduce proprietary or highly detailed crystal-growth conditions without a period source. |
| **3. Make white light** | Turn a monochromatic blue emitter into white-appearing light. | Select phosphor conversion or RGB mixing; compare color and an illustrative spectrum. The blue-plus-YAG path is the 1996 Nichia story. |
| **4. Package a lighting product** | See why a chip alone is not a lamp. | Assemble or inspect a representative package with emitter, phosphor, board, driver, thermal path, optics, and diffuser. Label the exact order as a simplified reconstruction. Use a separate 2012 A19 specimen model for the L Prize chapter. |
| **5. Test the 60 W replacement** | Compare the award entry with the retail production lamp. | Read the 2011 tested-entry card (910 lm, 9.7 W) and the separate 2012 production card (940 lm, 10 W). Compare the production lamp with the named 60 W incandescent-equivalent target; save separate source-linked notebook readings. |
| **6. From lab to market** | Explain the transition from research to an acceptable consumer product. | Review the 2000 DOE program, 2008 competition, 2011 award and 7,000-hour prediction, 2012 production lamp and updated projection, and 2013 completed lifetime test. Show that output, color, distribution, reliability, cost, and verification all mattered. |

Use the Menlo campaign’s chapter picker, date/brief/result layout, chapter lock/unlock behavior, and source links. Let a visitor replay completed interactions. Do not invent failed historical experiments to make the campaign dramatic; simulated wrong choices can teach a physical principle only when the outcome is clearly labeled simulated.

### Live bench and simulation behavior

- **LED switch:** Light appears immediately in the simulation. Do not copy the HID warm-up or hot-restrike behavior to an LED.
- **Color modes:** Blue-only, blue-plus-phosphor, and RGB are modes for teaching white-light methods. The emitted colors and spectrum curves are illustrative unless a particular measured package spectrum is used.
- **Power and light output:** Keep 2011 entry values (910 lm, 9.7 W, 93.4 lm/W) and 2012 production values (940 lm, 10 W, 94 lm/W) in separate source cards. If sliders or interpolated readings are added, label them simulated; do not imply that changing drive current preserves either product specification.
- **Thermal path:** Show that an LED package and driver still need thermal management. Do not describe the chip as producing “no heat.”
- **Dimming:** Offer a control as an illustrative feature. If compatibility or flicker is shown, tie it to a named lamp/driver/dimmer test; otherwise label it simulated.
- **Lifetime:** Present the 25,000-hour L Prize requirement, 2011 prediction, later 2012 projection, and completed April 2013 test as separate dated records. Present the retail lamp’s 30,000-hour rated average life separately. A fast game timer is not a measured aging test; do not call the rating a 25,000-hour test result or show a generic “LED lasts forever” claim.
- **Notebook:** Record the selected product or mode, timestamp, and documented/simulated status. Keep the saved reading separate from the historical product record.

## UI architecture using the 1879 and HID patterns

### Reuse from Menlo Park

Use [`MenloCampaign.tsx`](../../src/components/light-explorer/scene/menlo/MenloCampaign.tsx) and [`menlo-campaign.ts`](../../src/components/light-explorer/scene/menlo/menlo-campaign.ts) as the pattern for:

- Dated chapters with a title, brief, result, and source references.
- A campaign picker with sequential unlocking and explicit replay.
- A current-chapter HUD that shows the next step, progress, result, and sources.
- Work actions that make a historical process legible rather than hiding the story in free exploration.

For LED, use a small `led-campaign.ts` data file and a `LedCampaign` / `LedChapterHud` UI. The campaign can call into the local scene state for inspection and test actions without adding chip, spectrum, or package state to the shared filament store.

### Reuse from HID

Use [`HidCampus.tsx`](../../src/components/light-explorer/scene/hid/HidCampus.tsx), [`hid-layout.ts`](../../src/components/light-explorer/scene/hid/hid-layout.ts), [`HidHud.tsx`](../../src/components/light-explorer/scene/hid/HidHud.tsx), [`hid-evidence.ts`](../../src/components/light-explorer/scene/hid/hid-evidence.ts), and [`hid-experiments.ts`](../../src/components/light-explorer/scene/hid/hid-experiments.ts) for:

- A custom walkable site with room and station destinations.
- A map with the player’s location, building names, and direct station navigation.
- Campus Records separated by room, with chronology and claim-level evidence labels.
- Guided tours, component inspection, a dedicated measurement bay, and a local notebook.
- A simulation that continues while the visitor walks between rooms and reports its current state in the HUD.

Reuse shared `CampusCanvas`, `CampusHeader`, `CampusJobHud`, `useCampusControls`, and `useCampusJob` where the LED interaction fits those APIs. Keep LED-specific geometry, chapter progress, and lighting measurements local to the LED scene unless a later requirement calls for cross-era persistence.

### Visitor-facing shell

The gateway should keep its existing LED silhouette, tint, and size support. The 2000 marker should remain the large displayed date; the era title should say **LED General Lighting** so the displayed date is not read as the first LED invention. The in-game timeline and Records expose the 1962–2012 product history plus the 2013 L Prize test follow-up.

The current app already has an `led-era` data entry with the `led` visual and a roadmap state, and the gateway already renders an LED silhouette. The entry is not playable yet because `led` is not a store `EraId`/workshop route and no LED campus is mounted. The smallest implementation should add the route and scene while retaining the existing bulb art and timeline styling.

## Implementation plan

### 1. Add sourced era data

- Extend [`src/data/sources.ts`](../../src/data/sources.ts) with distinct source IDs for the 1962 paper, early 1971–1973 GaN emitters, Cree’s 1989 SiC blue LED, JST/Nobel GaN history, Nichia’s 1993 work, Nichia/Fraunhofer white LED development, DOE’s general-lighting timeline, DOE LED product/system basics, LED Lighting Facts, and each L Prize product/test record.
- Keep the existing generic `doe-history` record for broad context; do not rely on it as the only citation for the LED claims.
- Add `src/data/led-era.ts` for typed milestones, chapter copy, part claims, tour stops, product benchmark data, evidence flags, and source references. Follow the compact data pattern in `hid-era.ts`; do not make historical claims directly in JSX.
- Store the 2011 tested-entry values and 2012 retail-product values as separate typed records. Model the 25,000-hour requirement, award-stage prediction, updated 2012 projection, and completed 2013 test as dated timeline claims; do not treat the 2017 report’s 97 lm/W as a benchmark without resolving which product revision and wattage it describes.
- Update [`src/data/eras.ts`](../../src/data/eras.ts): retain `id: 'led-era'`, `visual: 'led'`, and `year: 2000`; change the title to **LED General Lighting**, set the product-history period to `1962–2012`, provide a new scene ID, and cite LED-specific source IDs. Put the 2013 lifetime-test follow-up in the in-game chronology/Records. Keep `status: 'roadmap'` until the new scene is complete; switch it to `available` only after routing and interaction work.

### 2. Add the custom campus route

Create `src/components/light-explorer/scene/led/` with a small, scene-specific split:

- `LedCampus.tsx` — local scene state, focus, campaign state, walking, tour, and overlays.
- `LedFloor.tsx` — room geometry, station targets, interaction points, and accessible names.
- `led-layout.ts` — building footprints, rooms, walkable bounds, doors, stations, and navigation tests.
- `led-evidence.ts` — room-level claims, chronology, tour stops, and `historical` / `interpretation` / `simulated` flags.
- `led-campaign.ts` — dated Menlo-style mission data and chapter progression.
- `led-simulation.ts` — small pure functions for the three white-light modes and benchmark display state.
- `LedPackage.tsx` — one representative white LED package and/or 2012 A19 lamp model. Keep a 1996 emitter model distinct from the later replacement bulb.
- `LedHud.tsx` — map, Records, build/inspection panel, notebook, tour card, and photometric station controls.

Avoid a generic LED simulation framework. The scene needs one blue-to-white explanation, one system/package experience, and one measured-product finale.

### 3. Wire the era into app state

- Add `'led'` to [`src/lib/store/types.ts`](../../src/lib/store/types.ts) `EraId`. `AppView` derives its non-gateway views from that union.
- Add `led: { view: 'led' }` to [`gateway/workshops.ts`](../../src/components/light-explorer/gateway/workshops.ts). `LightExplorerApp.selectEra` already selects by `LightEra.visual`, so the `led` visual is the route key; the public timeline `id` stays `led-era`.
- Add a lazy `LedCampus` import and a `view === 'led'` render branch in [`LightExplorerApp.tsx`](../../src/components/light-explorer/LightExplorerApp.tsx).
- Add the transition title and document title for the LED route. Use wording such as “2000–2012 — LED General Lighting” for the transition; keep 1962 in the in-game chronology, not in the gateway’s single year label.
- Add `'led'` to the `walkable` set in [`store/slices/shell.ts`](../../src/lib/store/slices/shell.ts) so the custom campus enters as a walkable scene rather than launching a Free Lab intro.
- Audit every `view === 'hid'` special case in `LightExplorerApp.tsx`, `Dialogs.tsx`, and the shared UI. Give LED the shared Sources/About dialogs and route LED help/Records through the new local campus UI.
- Add `led` to the exclusion in `CAMPUS_SCENARIOS`’s `Record<Exclude<EraId, ...>>` because this era uses its own campus, not `CampusGame`/`EdisonFactory`.
- Add `led` to the excluded eras in `EraFreeLab`’s type if the component’s generic union would otherwise accept LED as a Free Lab era.
- Decide explicitly whether LED receives CoachMarks. The existing coach maps cover the Free Lab eras; HID uses local help. If LED gets one-time hints, add a small set describing movement, map, campaign, and test bay.

### 4. Keep shared records and capture coherent

- Add a visit entry for `led` to `VISIT_FOR_VIEW` in [`src/lib/achievements.ts`](../../src/lib/achievements.ts) when LED becomes playable. This map drives the “visited all playable eras” record; do not register the visit while the gateway card is still unavailable.
- Add LED-specific capture subtitle/status text in [`src/lib/scene-capture.ts`](../../src/lib/scene-capture.ts). Do not let the generic fallback describe an incandescent filament or the LED circuit as powered when it is off.
- Confirm shared `Dialogs` returns the common Sources/About dialogs in LED view. The LED route should not depend on `CampusGame`’s `CampusScenario` for its content.
- `SemanticLayer.tsx` already reads `LIGHT_ERAS`; the new entry will appear there once the source-backed summary and status are updated.
- Keep generic Timeline, day/night, photo mode, graphics quality, reduced-motion handling, fullscreen, clean UI, audio, and return-to-gateway behavior wired through existing shared controls.

### 5. Implement the scene in a short sequence

1. Build the campus blockout and map with locations marked **interpretive**. Confirm each station is walkable and available from both the map and direct movement.
2. Add the origin exhibit and chronological records from 1962, 1989, 1993, and 1996 before implementing detailed interactions.
3. Add the blue/white conversion bench with blue-only, phosphor, and RGB modes; use a clearly labeled explanatory spectrum.
4. Add a package/system inspection with components supported by DOE product descriptions. Keep the 1996 conversion package distinct from the 2012 L Prize A19 lamp.
5. Add the named L Prize reading at a photometric bench, an accessible results panel, and a local notebook. Keep source values and simulated values visually distinct.
6. Add the Menlo-style chapter picker/HUD and the HID-style tour/records/map. Preserve chapter progress while moving between rooms.
7. Add app route, shell state, local dialogs, capture captions, visit tracking, and all era-key branches. Then mark the gateway entry available.

## Code touchpoints

| Area | Current files | LED change |
| --- | --- | --- |
| Era facts and sources | [`src/data/eras.ts`](../../src/data/eras.ts), [`src/data/sources.ts`](../../src/data/sources.ts), [`src/data/types.ts`](../../src/data/types.ts) | Add LED-specific source entries and content; preserve existing `led` visual type. |
| Gateway routing | [`gateway/workshops.ts`](../../src/components/light-explorer/gateway/workshops.ts), [`gateway/TimelineGateway.tsx`](../../src/components/light-explorer/gateway/TimelineGateway.tsx), [`gateway/BulbSilhouette.tsx`](../../src/components/light-explorer/gateway/BulbSilhouette.tsx) | Register view `led`. Bulb silhouette, color tint, and size already support the `led` visual; avoid rebuilding them without a design need. |
| App and state | [`LightExplorerApp.tsx`](../../src/components/light-explorer/LightExplorerApp.tsx), [`store/types.ts`](../../src/lib/store/types.ts), [`store/slices/shell.ts`](../../src/lib/store/slices/shell.ts) | Add the route, walkable shell state, transition/title copy, and scene dispatch. |
| Campus UI | [`scene/hid/HidCampus.tsx`](../../src/components/light-explorer/scene/hid/HidCampus.tsx), [`scene/hid/HidHud.tsx`](../../src/components/light-explorer/scene/hid/HidHud.tsx), [`scene/menlo/MenloCampaign.tsx`](../../src/components/light-explorer/scene/menlo/MenloCampaign.tsx) | Reuse shared campus controls and patterns; keep all LED-specific content and simulation in `scene/led/`. |
| Exhaustive scenario maps | [`scene/edison/campus-scenarios.ts`](../../src/components/light-explorer/scene/edison/campus-scenarios.ts), [`ui/EraFreeLab.tsx`](../../src/components/light-explorer/ui/EraFreeLab.tsx) | Exclude `led` from the generic factory scenario and Free Lab type because it owns a custom campus. |
| Dialogs and guidance | [`ui/Dialogs.tsx`](../../src/components/light-explorer/ui/Dialogs.tsx), [`ui/CoachMarks.tsx`](../../src/components/light-explorer/ui/CoachMarks.tsx) | Ensure shared sources/about are mounted; use campus-local help or add LED hints deliberately. |
| Captures and achievements | [`src/lib/scene-capture.ts`](../../src/lib/scene-capture.ts), [`src/lib/achievements.ts`](../../src/lib/achievements.ts) | Add LED scene captions and visit tracking when the era becomes playable. |
| Accessible history | [`seo/SemanticLayer.tsx`](../../src/components/light-explorer/seo/SemanticLayer.tsx) | Data-driven era list updates from `LIGHT_ERAS`; add the in-game chronology and controls with readable labels. |

## Acceptance checks for the later implementation

- [ ] The gateway continues to display **2000** and **LED General Lighting**; the in-game chronology begins with the 1962 red LED milestone.
- [ ] The chronology distinguishes 1962 visible red, early 1969–1973 GaN blue/violet devices, 1989 low-output SiC blue, 1993 bright nitride blue, mid-1990s parallel phosphor-white research, Nichia’s 1996 commercial milestone, 2000 general-lighting effort, and the L Prize through the 2013 test follow-up.
- [ ] Credits include Maruska and Pankove for earlier GaN work, Akasaki, Amano, and Nakamura for the efficient blue LED breakthrough, and Fraunhofer IAF’s parallel white LED work; “first blue LED” is not used for the 1993 event without qualification.
- [ ] The 1996 white LED and the 2012 Philips A19 replacement are modeled as different devices and dates.
- [ ] Campus records label documented historical facts, interpretive room placement, and simulated performance separately, with working source links.
- [ ] The visitor can walk between the origin gallery, research room, white-light bench, packaging workshop, and photometric bay; the map reaches every station.
- [ ] LED state remains coherent while walking. The switch is instant-on in the simulation; no HID warm-up or restrike behavior is applied.
- [ ] The 2011 award-entry card uses 910 lm, 9.7 W, 93.4 lm/W, 2727 K, and CRI 93 for the 200-sample average; the 2012 production card separately uses 940 lm, 10 W, 94 lm/W, 2727 K (with the FAQ’s 2700 K rounding noted), and CRI 92.
- [ ] The L Prize’s 25,000-hour requirement, 2011 7,000-hour award-stage prediction, 2012 updated projection, and 2013 completed test remain separate dated claims; the retail lamp’s 30,000-hour rated average life is not described as the tested result.
- [ ] The 2017 DOE profile’s 97 lm/W figure is not presented as an exact product specification without a source that pairs it with the relevant product revision and input wattage.
- [ ] A simulated spectrum, dynamic color blend, interpolated measurement, or accelerated test is identified as simulated and does not overwrite the historical source card.
- [ ] Timeline entry, lazy route, transition, tab title, dialogs, scene capture, map, keyboard/pointer/touch movement, photo mode, and return-to-timeline work with LED.
- [ ] Visit tracking and the all-eras-visited record include LED only once it is playable.
- [ ] The existing Edison, HID, and Free Lab routes continue to use their current screens and state.

The implementation should include a small assert-based test for the pure LED mode/benchmark functions and a small layout test for reachable stations when those modules are added. Run the project’s normal lint/build and manual desktop/phone walkthrough during implementation.

## Sources

### Origins and blue-light development

- [H. J. Round background, Nobel Prize popular-science document](https://www.nobelprize.org/uploads/2018/06/popular-physicsprize2014.pdf#page=1) — early solid-state electroluminescence reported in 1907; precursor context.
- [Holonyak and Bevacqua, “Coherent (Visible) Light Emission from Ga(As1−xPx) Junctions,” 1962](https://ieeemilestones.ethw.org/w/images/3/3c/Holonyak_CoherentVisibleLightEmissionFromGaAsPJunctions_APL1p82_1962.pdf#page=2) — contemporary paper reporting visible red emission.
- [U.S. DOE, “The History of the Light Bulb”](https://www.energy.gov/articles/history-light-bulb) — broad lighting chronology and the 1962 visible red LED milestone.
- [Cree LED corporate history](https://www.cree-led.com/company/about-cree-led-es/) — company account of its 1989 silicon-carbide blue LED milestone.
- [DOE, “R&D to Market Success: BTO-Supported Technologies Commercialized from 2010–2015”](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=43) — Cree’s 1989 LED was a silicon-carbide indicator product; also describes later LED system improvements.
- [Japan Science and Technology Agency, Akasaki research result](https://www.jst.go.jp/EN/achievements/research/isamu_akasaki2016.html) — high-quality GaN and low-temperature AlN buffer research.
- [Nobel Prize, Shuji Nakamura biography](https://www.nobelprize.org/prizes/physics/2014/nakamura/biographical/) — the shared blue LED history, key dates, device/process work, 1993 announcement, and white-light development.
- [Nobel lecture review, “Background story of the invention of efficient blue InGaN light emitting diodes”](https://journals.aps.org/rmp/abstract/10.1103/RevModPhys.87.1139) — technical chronology and references to period papers.
- [National Academies, Assessment of Advanced Solid-State Lighting, ch. 3](https://www.nationalacademies.org/read/18279/chapter/5) — describes Pankove’s early GaN LED work and distinguishes it from later high-brightness devices.
- [Sarnoff Collection at The College of New Jersey, first GaN blue LED](https://embark.tcnj.edu/objects-1/info/385?query=Artist_Maker+%3D+%22427%22&sort=0) — collection description of Pankove’s 1972–1973 blue/green devices and Maruska’s earlier GaN work.
- [Nichia corporate history](https://www.nichia.co.jp/en/about_nichia/history.html) — Nichia’s 1989 GaN research, 1993 high-luminance blue LED, and 1996 white LED account. Use it with Nobel/JST records for a balanced account.
- [Fraunhofer IAF 1997 award release](https://idw-online.de/de/news?id=4122&print=1) — contemporary report that Fraunhofer IAF developed phosphor-converted single-chip white LEDs in parallel with Nichia.
- [Nichia company overview](https://www.nichia.co.jp/en/about_nichia/info.html) — lists the company headquarters in Anan, Tokushima Prefecture; it does not identify the historic LED research building.

### White LEDs and general-lighting systems

- [U.S. DOE, Solid-State Lighting overview](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/ssl-overview_brochure_feb2013.pdf#page=4) — separates the early monochrome period from LED general lighting and dates the DOE/private-industry packaged-white-LED initiative to 2000.
- [U.S. DOE, LED Basics](https://stage.energy.gov/cmei/ssl/led-basics) — phosphor-converted and color-mixed white-light approaches, color quality, optical directionality, lifetime conventions, and product trade-offs.
- [U.S. DOE, Light-Emitting Diode Lamps](https://www.energy.gov/cmei/buildings/light-emitting-diode-lamps) — LED source, driver, base, optical, thermal, mechanical, and electrical product components.
- [U.S. DOE, “LED Watch: Lighting Facts,” 2010](https://www1.eere.energy.gov/buildings/ssl/pdfs/52_ledwatch_5.10.pdf#page=1) — dates the Quality Advocates/Lighting Facts launch to December 2008.
- [U.S. DOE, SSL Manufacturing Roadmap, 2013](https://www.energy.gov/sites/prod/files/2014/08/f18/ssl_manuf-roadmap_sept2013.pdf#page=102) — also describes the program as created in December 2008.
- [U.S. DOE, LED Lighting Facts](https://www.energy.gov/cmei/ssl/led-lighting-facts) — current DOE page dates the program’s creation to 2009; document the discrepancy with earlier material.

### L Prize product and adoption

- [U.S. DOE/Philips, January 2012 L Prize presentation, p. 12](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=12) — photometric test results for 200 pre-production entry samples: 910 lm, 9.7 W, 93.4 lm/W, 2727 K, CRI 93.
- [U.S. DOE/Philips, January 2012 L Prize presentation, pp. 23–24](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/lprize-webinar_01-18-12.pdf#page=23) — production lamp: 940 lm, 10 W, 94 lm/W, CRI 92, 2700 K, and 30,000-hour rated average life; projected maintenance values are tied to the dated test update.
- [U.S. DOE, May 2012 L Prize competition update, p. 6](https://www1.eere.energy.gov/femp/pdfs/ntwg_052012_rannels.pdf#page=6) — production performance summary with 940 lm, 94 lm/W, CRI 92, and 2727 K.
- [U.S. DOE, 2012 L Prize A19 FAQ](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/faqs_lprizewebinar_jan2012.pdf#page=2) — production lamp comparison table; reports CCT rounded to 2700 K.
- [U.S. DOE, L Prize lumen-maintenance update, July 2013](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/postings_07-02-13.pdf#page=1) — award-stage 7,000-hour basis and 97.1% prediction; the 200 entry lamps passed 25,000 hours on April 29, 2013 and averaged 100% maintenance.
- [U.S. DOE/PNNL, L Prize lumen-maintenance test report, p. 14](https://www.energy.gov/sites/prod/files/LPrize_60W-LumenMaintTesting_2016.pdf#page=14) — official lifetime requirement and statistical definitions.
- [U.S. DOE, L Prize commercialization profile, 2017](https://www.energy.gov/sites/prod/files/2017/06/f34/BTO_Commercial_Technology_Report_April%202017.pdf#page=46) — award and retail chronology; later profile gives 940 lm / 97 lm/W but does not give paired input watts.
- [U.S. DOE, L Prize impact summary, 2017](https://www.energy.gov/sites/prod/files/2017/10/f38/rdimpactsummary_lprize.pdf#page=1) — later narrative pairs 940 lm with CRI 93 / CCT 2727 K and the completed lifetime-test result; use the dated 2012 entry and production records for separate product cards.
- [U.S. DOE/PNNL, “Compact Fluorescent Lighting in America”](https://www1.eere.energy.gov/buildings/publications/pdfs/ssl/cfl_lessons_learned_web.pdf#page=12) — one CFL market-introduction account; its date differs from DOE’s later lighting-history page, so avoid using it to set a precise CFL-to-LED boundary.

## Still unverified

- A dated architectural plan or interior photograph that establishes the exact Nichia laboratory used for the 1989–1996 LED work.
- Exact room names, dimensions, bench positions, and visitor routes for the proposed Anan/Tokushima campus.
- A dated 1996 white LED package drawing suitable for an exploded 3D model; the corporate history establishes the blue-plus-yellow-phosphor method, not every package detail.
- The precise lamp revision and input-power basis behind the 2017 DOE profile’s 97 lm/W figure. Do not put it on a benchmark card until a primary source pairs that efficacy with the tested or production product and its wattage.
- Rights to reuse historical product photographs or proprietary device imagery. Prefer original schematic-style models unless an image has a clear reuse license.
