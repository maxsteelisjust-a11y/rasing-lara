# Additional visitor dialogue head icons (Astra, 21 Dec 2026)

Owner approved 14 new heads: two moods for each of the seven visitors. The existing neutral/happy/annoyed icons are retained (six integrated by Claude, SMG4's three currently staged in `assets/incoming/visitor_poses_round1/`). These are two original full-size source atlases; final extracted icons are 128×128 transparent WebP/PNG, consistent with the existing talk-panel heads.

## Exact source layout

`heads_extra_a.png` — 1536×1024 RGBA, **3 columns × 2 rows** (512×512 nominal cells).

| Position | Visitor | Mood |
| --- | --- | --- |
| R1C1 | Gojo | surprised |
| R1C2 | Mahito | surprised |
| R1C3 | Vox | surprised |
| R2C1 | Gojo | shy/sad |
| R2C2 | Mahito | shy/sad |
| R2C3 | Vox | shy/sad |

`heads_extra_b.png` — 1774×887 RGBA, **4 columns × 2 rows** (~443.5×443.5 nominal cells).

| Position | Visitor | Mood |
| --- | --- | --- |
| R1C1 | Pomni | surprised |
| R1C2 | Jax | surprised |
| R1C3 | Pierrot | surprised |
| R1C4 | SMG4 | surprised |
| R2C1 | Pomni | shy/sad |
| R2C2 | Jax | shy/sad |
| R2C3 | Pierrot | shy/sad |
| R2C4 | SMG4 | shy/sad |

## Claude handoff

- Match current naming: suggested `head_<visitor>_surprised` and `head_<visitor>_shy`, lowercase visitor IDs as already used. One shy/sad icon per visitor; optionally map sad to the same icon, not two separate art files. Keep runtime mood names/tags consistent with the existing MOODS system. Do not remove neutral/happy/annoyed or alter their visual registration.
- Use the existing 128×128 square head crops as scale and center guides. Compare all five moods; choose consistent facial registration and scale for each visitor without stretching. For Jax use his face width and eyes as anchors even though ears tilt in shy mood. Keep hats, hair, antenna, bells and neck/bowtie details. In sheet B Pomni's right bells cross the nominal C1 boundary; extract the whole shape using the gap before Jax. Keep the two separate rows distinct.
- Both sources have genuine alpha channels and zero-alpha background samples. Sheet A has coloured RGB values under fully transparent pixels (the raw preview can appear to have a gradient); do not use this RGB as visible background. Clean faint fringes/noise; clear invisible RGB where appropriate and preview on the actual dialogue panel before converting to WebP. 
- No game code or manifest changes. For SMG4, integrate these two alongside his previous three when his data and head support land. Gojo's blindfold remains fully on, Pierrot's expression stays silent/theatrical. No additional visitor story content.
