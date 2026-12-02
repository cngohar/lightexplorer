# Schenectady Works, 1913 — GE Research Laboratory reconstruction

The walkable 1913 campus keeps the three-building topology of `scene/edison/campus-layout.ts` (12 × 12 m scene modules, doors on the yard path, one aisle per room) so every route in `campus-scenarios.test.ts` and `campus-layout.test.ts` stays valid. What the 1913 era adds is what the visitor **sees** around that topology, and every added thing is classified below.

No surveyed footprint exists in the open records reviewed. The [NRHP #75001227 nomination](https://npgallery.nps.gov/AssetDetail/NRIS/75001227) for the General Electric Research Laboratory (Building 5, completed 1914) describes a seven-story red-brick block over a raised basement with six pilaster bays — twelve windows wide — stone cornice bands, a flat parapet and a one-story hipped-roof brick gatehouse, but its Item 10 gives no feet or meters. The [1900 Sanborn key map](https://www.loc.gov/item/sanborn06246_014/) shows only the "HIGH FENCE" around the "GROUNDS OF THE GENERAL ELECTRIC CO." and the [1907 LoC panorama](https://www.loc.gov/item/2007661113/) shows multi-story brick works blocks and plant rail tracks. **Every linear dimension in the scene is therefore a photo-proportioned reconstruction** — a proportion read off the Building 5 elevation photograph and scaled to the existing scene module — never a surveyed measurement. The research block is drawn with three stories and the wings with two (Building 5 has seven) so the yard stays readable; the records say so.

```text
            HIGH FENCE  ───────────────────────────────────────────  [D existence · A line]
            plant railway spur  ═══════════════════════════════════  [A]
   visitor arrives (0, 13.15)
   ┌─ brick courtyard paving ───────────────────────────────────────┐  [I]
   │   750 W Mazda C standard                              1,000 W Mazda C standard        brick gatehouse
   │   x −21.1 · z 8.0 [D lamp / I pole]                    x 21.1 · z 8.0 [D lamp / I pole]       x 25 · z 10.2 [D form · A pos]
   ┌───────────────┐        ┌───────────────┐        ┌───────────────┐
   │ MAIN LAB      │        │ GLASS HOUSE   │        │ WIRE & TOOL   │   doors on the yard path [I]
   │ 3 × 3.15 m    │        │ 2 × 3.15 m    │        │ SHOP 2 × 3.15 │
   │ facade [A]    │        │ facade [A]    │        │ facade [A]    │   x −13.4 · 0 · 13.4
   │ pilaster bays,│        │ raised base-  │        │ stone cornice,│
   │ paired windows│        │ ment band     │        │ flat parapet  │
   └───────────────┘        └───────────────┘        └───────────────┘
          backdrop works blocks & stacks [A]  (1907 panorama type, behind the fronts)

 Main Laboratory interior, 1913 (campus `lab` wing, single level, 4.4 m bay [I])
 ┌──────────────────────── back wall ────────────────────────────────┐
 │  window [I]        ARCHIVE CORNER · 1900–1950 exhibit wall        window [I]   "Free Lab" sign
 │  x −3.95           [D content · I position]  x 0, z −5.77           x 3.95        x 4.8, z −4.25
 │                                                                      test bench x 4.05, z −3.5 [I]
 │  vacuum & gas bench x −4.05, z −0.95                                assembly bench x 4.05, z −0.95 [I]
 │  McLeod gauge · liquid-air trap · copper-turnings scrubber [D apparatus · I layout]
 │                     walkable aisle  |x| ≤ 2.93  ↕  (ARCHIVE SPOT x 0, z −4.55)
 │  Mazda B vs Mazda C table x −4.05, z 1.6 [D lamps · I rack]
 │                                door (x 0, z 4.7–5.6)
 └────────────────────────────────────────────────────────────────────┘
```

D is documented, A is approximate, and I is interpretive. The facade is a photo-proportioned archetype of Building 5 — a 1914 building — so the chronology labels it `facade-archetype`, never "the 1913 laboratory building": the exact 1913 building number and room plan are a documented gap. The ground floor the visitor walks up to is modeled (brick pilasters between the entrance bay and the window bays, tall multi-pane sashes with stone lintels and sills, a raised basement band split around the door, a stone belt course); the upper floors are one textured plane carrying the same vocabulary plus an emissive window map for dusk.

The two outdoor **Mazda "C" demonstration standards** carry the only ratings the October 1913 record supports — 750 W and 1,000 W nitrogen-filled lamps with a large spherical globe on a long tubular neck, a concentrated single-helix filament held low and a mica baffle above the stem ([Langmuir & Orange, Trans. AIEE 32, 1913](https://doi.org/10.1109/T-AIEE.1913.4765101); [LampTech](https://www.lamptech.co.uk/Documents/IN%20Gasfilled.htm)). They light the courtyard at dusk and night; the poles themselves are an interpretive setting for the documented lamp type. They stand just outside the walkable yard, clear of every building footprint, so no route passes through a pole (the former 1913 yard posts stood inside the footprints and were never visible).

Inside, the **apparatus bench** on the west side of the lab (where the filament bench stood in the earlier eras before it moved to the shop) carries the three props that distinguish Langmuir's gas-handling from a lamp factory: a McLeod mercury gauge, a liquid-air cold trap in a silvered Dewar, and a heated copper-turnings oxygen scrubber — all labeled educational models with painted scales. The Free Lab room (`scene/langmuir/Room.tsx`) gets the same bench beside the gas station's cylinder, and both rooms carry the **Mazda B (vacuum, blackened) vs Mazda C (nitrogen, clear)** comparison; the C burns with the visitor's circuit. The 1913 lamp itself gains the **mica heat baffle** as a selectable part (documented on the Mazda C; shape reconstructed). The 1936 coiled-coil lamp omits it, as it omits the glass tip.

The **Archive Corner** is the two-tier rule from `LANGMUIR-1913-RESEARCH.md` §8: a walk-up exhibit wall on the lab's back wall whose four plaques open the Campus Records on the archive section, plus the same cards in the Free Lab notebook. It is the only place the 1900–1901 Steinmetz barn origin, Whitney's 1909 hire of Langmuir, Coolidge's 1910–1913 drawn wire (US 1,082,933), the 1914–1915 argon–nitrogen rollout in 100–500 W sizes, Building 37 (1925) and its 1926 rooftop monogram, the 1932 Nobel Prize and the 1950 move to Niskayuna are taught. None of them is modeled outdoors or on the Free Lab lamp; `scene/schenectady/schenectady-layout.test.ts` fails if a chronology entry dated 1922 or later is ever marked present in the scene.

## Claim → evidence

| Claim in the scene | Class | Source |
| --- | --- | --- |
| Research block: multi-story red brick, pilaster bays, paired windows, stone cornices, parapet, raised basement; gatehouse form | D (form) / A (proportion) | NRHP #75001227 nomination + photograph, Building 5 (1914) |
| Three rooms keep 12 × 12 m scene modules; lab 3 × 3.15 m, wings 2 × 3.15 m | I | Circulation; story count reduced from seven on purpose |
| Plant rail tracks and a fenced works yard | A | 1900 Sanborn key map ("HIGH FENCE"), 1907 LoC panorama |
| Mazda C demonstration standard: 750 W / 1,000 W nitrogen, spherical long-neck globe, mica baffle, filament held low, ≈ 0.5 W/mean horizontal candle | D | Langmuir & Orange, Trans. AIEE 32 (1913); US 1,180,159 (filed Apr 1913, granted 1916) |
| Pole positions, courtyard paving extent, buffer stop | I | Interpretive setting |
| McLeod gauge, liquid-air cold trap, heated copper-turnings O₂ scrubber | D (apparatus) / I (bench layout) | Langmuir's 1913 gas-handling practice; AIEE paper |
| Mazda B (vacuum, blackened) vs Mazda C (nitrogen, clear) contrast | D | LampTech gas-filled lamp history |
| Mica baffle on the 1913 lamp | D (presence) / I (shape) | US 1,180,159; Mazda C descriptions |
| Archive Corner content: 1900–01 barn, 1909 hire, Coolidge wire 1910–13, 1914–15 rollout, Building 37 1925 / 1926 monogram, 1932 Nobel, 1950 Niskayuna | D | NRHP #75001227; US 1,082,933; Nobel Prize archive |
| Argon–nitrogen (≈ 85 % Ar / 15 % N₂) in 100–500 W lamps | D, archive-only (1914–1915) | LampTech; US 1,180,159 |

The in-app Campus Records (notebook button in the yard) carry the same ledger with per-claim evidence tags, the 1900–1950 chronology with presence labels, the Archive Corner cards and the per-building facade note ("photo-proportioned, not measured").
