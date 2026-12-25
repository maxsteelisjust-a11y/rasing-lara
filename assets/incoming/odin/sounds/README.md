# Odin — owner-approved sound effects (25 Dec 2026)

Ten electronic virtual-pet effects, matched to Lara's existing gentle handheld-game sounds. Odin is lower and rounder. Generated with Sound and edited for the game. No dog recordings, voices or music.

All files are OGG Vorbis, mono, 44,100 Hz. Peaks are about 40% of full scale (−8 dBFS), with smooth starts and endings. The owner listened to and approved both takes.

| Files (A and B) | Duration | When to use |
|---|---:|---|
| odin_boof_A.ogg / odin_boof_B.ogg | 0.3 s | Grumpy little boof |
| odin_sneeze_A.ogg / odin_sneeze_B.ogg | 0.7 s | Tiny sneeze |
| odin_snore_A.ogg / odin_snore_B.ogg | 2.0 s | Occasional snore while Odin sleeps |
| odin_begging_A.ogg / odin_begging_B.ogg | 0.6 s | Begging, hopeful rising sound |
| odin_caught_A.ogg / odin_caught_B.ogg | 0.6 s | Caught after mischief, two descending notes |

For Claude during B3: copy the approved files to `assets/sounds/`, run `python3 tools/make_manifest.py`, and register the two takes of each effect in the sound table. Vary takes and keep the volume within the existing effects slider. Keep the snore occasional and Odin's sounds from overlapping one another. Do not change Lara's sounds. These are staged assets only and are not yet wired into gameplay.
