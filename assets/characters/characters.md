# ClearCut History — characters & channel voice

**Channel narration voice:** Kokoro `bm_george` (British male), speed 0.95–1.0, lang `en-gb` (kokoro-onnx v1.0 model). Respellings live in `pronunciation.json` and are sent only to Kokoro.

Rig source: `tools/kit/rigs.mjs` (`character()`, `horse()`, `rider()`, `cavalrySymbol()`, `elephant()`), animated by `tools/kit/runtime.js`.
Rig groups: `j-body` (bob), `j-tor` (torso lean + breathing), `j-hd` (head tilt), `face` (head turn), `eyes` (blink, pivot `data-ey`), `brows` (react), `m0/m1/m2` (talk), `j-uR/j-lR` front arm, `j-uL/j-lL` back arm, `j-gRu/j-gRl/j-gLu/j-gLl` legs. Hands: `hR-open|grip|point|fist`; props sit inside the gripping hand (`propR`).
Poses: idle, hold, holdHigh, point, gesture, weigh, react, fist, crop, reins, offer, chest, slump, hammer, write, drum. Leg modes: stand (walk cycle), sit, ride.
Scale: a standing adult is 560 units (feet to turban top) at scale 1. Horse withers = 200 units; riders in the saddle use the character rig at 0.36. Adults in one shot share a scale (±5%).

| key | name | era | look | colours |
|---|---|---|---|---|
| babur | Babur | 1526 | Timurid cap wrapped in a turban, long coat, short beard, rides a grey horse | Mughal green #2F5D3A, gold |
| lodi | Ibrahim Lodi | 1526 | large rounded turban with jewelled sarpech, full beard | ochre-brown, cream |
| akbar | Akbar (teen) | 1556 | plumed turban with sarpech, smaller build (0.88) | Mughal green |
| bairam | Bairam Khan | 1556 | white turban, long coat, full beard | sage green |
| hemu | Hemu | 1556 | plumed turban, big moustache, rides a war elephant (howdah) | maroon #6E2E3A |
| abdali | Ahmad Shah Abdali | 1747–67 | large Afghan lungee turban with tail + jigha, long slate coat, riding crop | Afghans slate #5B6770 |
| najib | Najib-ud-Daula | 1757–60 | dark Rohilla turban, sharp eyes, long beard, sealed letter | slate-dark #4E5560 |
| raghunath | Raghunath Rao | 1757–58 | saffron Maratha pagadi, white angarkha, saffron sash, on horseback | Marathas saffron #D9822B |
| bhau | Sadashivrao Bhau | 1760–61 | deep saffron pagadi, saffron angarkha, square jaw, big moustache | saffron |
| vishwasrao | Vishwasrao | 1760–61 | lighter build (0.86), pearl earring, jewelled pagadi | white + saffron |
| shuja | Shuja-ud-Daula | 1760 | plum jama, turban with sarpech, big moustache, two letters | Awadh plum #7A4B6B |
| alamgir | Alamgir II | 1757 | old, white beard, seated on the throne under the chhatra | Mughal green, gold |
| emperor | Mughal emperor (unnamed, ep04 tease) | 1760s | seated, short beard | Mughal green |
| madhavrao | Peshwa Madhavrao | 1761 | young, jewelled pagadi | white + saffron |
| mahadji | Mahadji Shinde | 1771 | saffron pagadi and angarkha, big moustache | saffron |
| merchant | Company merchant | 1757–61 | black coat, tricorne | black |
| redcoat | Company soldier | 1757–61 | the only red coats in the series, white cross-belts, shako | Company red #A8322D |
| chief1-3, envoy, official, smith, drummer | generic | — | costume variants | per army |

Period rules: royal power = sarpech/jigha, throne, chhatra, seal. Never a European crown on an Indian or Persian ruler. Persian riders wear the tall Afsharid cap.
Animals: `assets/characters/animals/` (horse, rider, elephant generated from rigs.mjs; see README there).
