# TODO: 1879 Era Historical Accuracy

**Status:** Implementation complete (30 Nov 2026); runtime and build checks were not run.  
**Scope:** Historical content, buildings, objects, people, and simulated values in the Edison / Menlo Park 1879 era.

## Preserve these supported details

- The October 22, 1879 notebook account describes a carbonized cotton-thread lamp, records about half a candlepower, 18 carbon cells, and resistance rising from 113 Ω to about 140 Ω. After 13½ hours the cells were increased; the bulb cracked after about another hour.
- The December 1879 demonstration lamp is a separate object: a Bristol-board carbon arch / horseshoe with platinum connections. The Smithsonian specimen is reported as one used at the December 31 demonstration. Its neck contacts and thread binding are documented by the Smithsonian socket record.
- Campus Records label the relative placement and reconstructed details per claim. The working sequence and equipment positions are adapted for play.
- The history and tour already place the public demonstration in the larger electric-lighting system. Keep the distinction between building one lamp and demonstrating a system of lamps, generators, and wiring.

## Work items

### 1. Separate the October and December lamp records

- [x] Keep the October cotton-thread lamp and December Bristol-board demonstration lamp as two dated examples in text, visuals, and component data.
- [x] Correct the generic build-step description that turns October cotton thread into a horseshoe. Rutgers transcribes the October trial as “straight carbons”; the December demonstration specimen is the horseshoe / arch.
- [x] Keep the October resistance and duration figures attached only to the October cotton-thread test. Do not imply they were measured on the December Bristol-board artifact.
- [x] Review the shared lamp component description and source references so its material, shape, and measurements all describe the same specimen.
- [x] Preserve the October test's full outcome where useful: after 13½ hours the team raised the battery input and the bulb cracked after roughly another hour.

Likely code locations: `src/data/history.ts`, `src/data/lamp-components.ts`, `src/data/edison-tour.ts`, and `src/components/light-explorer/scene/edison/factory-work.ts`.

### 2. Correct the bamboo chronology and the Columbia claim

- [x] Change the README entry that places bamboo in the 1879 era.
- [x] Remove or correct the claim that bamboo filaments lit the *Columbia* on its initial installation. Rutgers dates that installation to late April 1880 and the first bamboo lamp tests to July 19, 1880. Smithsonian says the ship's 115 lamps had cardboard filaments.
- [x] If bamboo remains selectable in the 1879 trials, label it as a later 1880 preview or gate it to the later date.
- [x] Keep bamboo's commercial adoption and long-life claims dated to the documented 1880 development period, with a source for any exact hour figure.

Likely code locations: `README.md` and `src/data/trial-candidates.ts`.

### 3. Decide how to represent the Menlo Park site

- [x] Use the later composite for the broad campus layout and label reconstructed positions in the Campus Records.
- [x] See the source-annotated campus plans in `docs/menlo-park-1879-layout.md` and the claim-level sources in the Campus Records.
- [x] Keep furnace, bench, and instrument positions labeled as gameplay adaptations; the scene makes no claim about exact historical coordinates.
- [x] Keep the distinction between the original laboratory's earlier internal machine shop and the later separate machine-shop building.
- [x] Do not treat Henry Ford's Menlo Park reconstruction as a single-period 1879 plan; The Henry Ford notes that it combines arrangements from different periods.

Likely code locations: `src/components/light-explorer/scene/edison/campus-layout.ts`, `campus-scenarios.ts`, and `CampusScene.tsx`.

### 4. Audit trial materials and every historical benchmark

- [x] Add a per-candidate source for each claimed material, date, and historical outcome, or label the claim as an in-game approximation when no dated record supports it.
- [x] Label cedar as a gameplay stand-in and cardboard/beard-hair lifetimes as simulated because the cited records do not establish those runtimes.
- [x] Recheck the Bristol-board “quick to fail” description and eight-hour benchmark. Rutgers describes a November 16 cardboard lamp as the first lamp that answered the team's purpose; Smithsonian documents 115 cardboard-filament lamps on the *Columbia* voyage. The voyage is not a continuous burn-time measurement, so do not convert it into an exact lifetime.
- [x] Rename the “Carbonized Horsehair” entry if it refers to the later anecdote about a human beard. Keep that anecdote clearly distinguished from a dated laboratory notebook entry; its date has not been established here.
- [x] Change “historical 110 V” to a simulation setting unless a dated source establishes that voltage for the specific trial. The October 22 account records 18 carbon cells.
- [x] Keep simulated bake difficulty, endurance, brightness, and accelerated rig-hours separate from measured historical results in labels and data types.

Likely code location: `src/data/trial-candidates.ts`.

### 5. Clarify the vacuum-pump depiction

- [x] Replace the phrase “hand-operated Sprengel mercury pump” with a historically precise description. Rutgers distinguishes the early mechanical hand pump from later Geissler and Sprengel mercury-pump arrangements, including combinations.
- [x] Identify a specific pump only if a source ties that model to the depicted date and task; otherwise label the visual as a reconstruction of the vacuum process.

Likely code locations: `src/data/edison-tour.ts` and the Edison vacuum-work description in `factory-work.ts`.

### 6. Complete the people and system context

- [x] Credit Charles Batchelor as the author of the October 22 notebook entry and include the relevant laboratory team's role.
- [x] Where the scene discusses glassblowing, identify Ludwig Böhm when appropriate; distinguish documented roles from reconstructed character actions.
- [x] Review whether Francis Upton's role belongs in the 1879 context panel.
- [x] Keep the demonstration framed as an electric-lighting system, not solely a bulb. The 1879 campus demonstration, generators, wiring, and distribution are part of the historical story.

Likely code locations: `src/data/history.ts`, `src/data/edison-tour.ts`, and `src/components/light-explorer/scene/edison/campus-scenarios.ts`.

## Historical references

### Rutgers, Thomas A. Edison Papers

- [The Carbon-Filament Lamp](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp) — October 22 notebook transcription and measurements; November 16 cardboard lamp; October 27 list of trial materials.
- [October 22, 1879 notebook document](https://edison.rutgers.edu/images/innovations/TAEBdocs/Doc1831_EL_10-22-79_linked.pdf) — primary notebook scan referenced by the Rutgers account.
- [1879 chronology](https://edison.rutgers.edu/edit-chronology/chronology-details/1871---1880/1879) — first successful carbon-filament test and December public demonstration dates.
- [1880 chronology](https://edison.rutgers.edu/edit-chronology/chronology-details/1871---1880/1880) — *Columbia* installation, first bamboo lamp tests, and lamp production dates.
- [Expanding the Laboratory](https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory) — campus facilities, staff growth, and the expanded laboratory's workspaces.
- [Building the Lab](https://edison.sas.rutgers.edu/life-of-edison/biographical-essays/factory/building-the-lab) — original laboratory building and its early internal layout.
- [The Platinum-Filament Lamp](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp) — early mechanical hand pump and later Geissler / Sprengel pump work.
- [From Research to Development](https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/from-research-to-development) — 1880 filament development and commercial-lamp context.

### Smithsonian, National Museum of American History

- [Demonstration Incandescent Lamp](https://americanhistory.si.edu/pt/collections/object/nmah_705033) — single-arch Bristol-board lamp; its donor reported it as one used in the December 31, 1879 demonstration.
- [Edison friction-type keyed lamp socket](https://americanhistory.si.edu/collections/object/nmah_996375) — original paper horseshoe lamp, neck contact strips, thread binding, and wooden socket description.
- [Columbia and the Edison lamp](https://americanhistory.si.edu/lighting/scripts/s19c.htm) — Smithsonian account that all 115 cardboard-filament lamps survived the two-month voyage.
- [Edison “New Year's Eve” Lamp record](https://collections.si.edu/search/detail/edanmdm:nmah_704361) — Smithsonian catalog record for a lamp used in the December 1879 public demonstration.

### Site and later recollection references

- [National Register site map, Menlo Park 1876–1882](https://npgallery.nps.gov/GetAsset/6b191b6a-3f2e-4f5d-a61f-1e81618ef60a) — historic property map with laboratory, machine shop, office, carbonizing furnace, and galvanometer foundation.
- [The Henry Ford: Thomas Edison's Menlo Park Laboratory](https://www.thehenryford.org/collections/explore/articles/thomas-edisons-menlo-park-laboratory) — explains that the Dearborn reconstruction represents more than one period.
- [The Henry Ford: Menlo Park Glass House](https://www.thehenryford.org/collections/explore/artifact/20224) — building history, Ludwig Böhm's workspace, and the Glass House's earlier use.
- [Cosmopolitan, September 1930 scan](https://upload.wikimedia.org/wikipedia/commons/b/bf/Cosmopolitan_1930-09.pdf) — later first-person beard-hair anecdote attributed to Edison; not a dated 1879 notebook record.

## Accuracy guardrail for later implementation

For each visible historical claim, attach a source that supports that specific date, object, or measurement. Mark reconstructed layouts and simulated values as such. Where the records do not settle an exact bench, pump, building position, or runtime, describe the uncertainty instead of presenting a gameplay value as a recorded fact.
