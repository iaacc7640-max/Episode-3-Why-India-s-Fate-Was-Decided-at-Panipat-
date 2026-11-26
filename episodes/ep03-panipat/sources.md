# Sources — Episode 3 "Why India's Fate Was Decided at Panipat"

## Book
- Rajiv Ahir, *A Brief History of Modern India* (Spectrum), Ch. 4, pp. 65–67 and 78, incl. the box "Why Many Empire-shaking Battles at Panipat?" — **the PDF (ahir.pdf) was not in this repository**, so the book's points were used exactly as given in the episode brief (six reasons; three battles; Punjab ceded 1751–52; last major invasion 1766–67; Marathas as the Company's strongest rival). No verbatim book quotes are shown on screen; the box appears as a paraphrase.

## Fact checks (read 26 Nov 2026 via the web-fetch tool)
| Claim in script / on screen | Source | Result |
|---|---|---|
| First Battle of Panipat 21 Apr 1526; Mughal victory, start of Mughal rule | https://en.wikipedia.org/wiki/First_Battle_of_Panipat | confirmed |
| Second Battle 5 Nov 1556; "13-year-old Akbar and his guardian, Bairam Khan"; Hemu "atop an elephant"; "struck in the eye by a chance Mughal arrow" | https://en.wikipedia.org/wiki/Second_Battle_of_Panipat | confirmed (script says "only a teenager"; no eye detail, no gore) |
| Abdali served Nader Shah; after the 1747 assassination raised by a military council ("effectively a military coup rather than an election"); crowned near Kandahar; born 1720–22 | https://en.wikipedia.org/wiki/Ahmad_Shah_Durrani | confirmed (council/coup wording from the page summary; trust tag on screen) |
| Abdali's invasions: first 1747–48; Punjab treaty 1751–52 ("annexation of Punjab including Multan, Lahore"); 1756–57 Delhi; 1759–61; later 1764–65, 1766–67, 1768–69, attempted 1769–71 | https://en.wikipedia.org/wiki/Ahmad_Shah_Durrani | Wikipedia counts more invasions than the book; script keeps the book's "last major invasion 1766–67" and adds "some sources count one final attempt in 1769" + SOURCES DIFFER tag |
| Delhi sacked 1757; Alamgir II kept as vassal; Najib-ud-Daula made Mir Bakhshi | Ahmad_Shah_Durrani; https://en.wikipedia.org/wiki/Najib_ad-Dawlah ("appointed to the post of Mir Bakhshi") | confirmed |
| Mir Bakhshi = chief military official, administered the mansabdari system | https://en.wikipedia.org/wiki/Bakhshi_(Mughal_Empire) | confirmed ("head of the empire's military department") |
| Raghunath Rao: younger brother of Peshwa Balaji Baji Rao; b. 1734; reached Delhi Aug 1757; Najib left 6 Sep 1757; Siege of Lahore Apr 1758 | https://en.wikipedia.org/wiki/Raghunathrao | confirmed |
| Sadashivrao Bhau: Peshwa's cousin; aged 30; died in battle with his commanders; two-month siege and food shortages in the Maratha camp | https://en.wikipedia.org/wiki/Sadashivrao_Bhau | confirmed |
| Vishwasrao: aged 18; killed in the most intense fighting c. 1:00–2:30 pm (arrow, then shot) | https://en.wikipedia.org/wiki/Vishwasrao | confirmed ("killed by a shot", no detail) |
| Third Battle 14 Jan 1761; Rohillas and Awadh (Shuja-ud-Daula) on the Afghan side; Panipat ~97 km north of Delhi; deaths heavily disputed (60,000–70,000 troops believed killed; other estimates higher) | https://en.wikipedia.org/wiki/Third_Battle_of_Panipat | confirmed → script says "tens of thousands … still argued over" (ESTIMATE + HISTORIANS DISAGREE tags) |
| Mahadji Shinde led a Maratha army back north in 1771; Madhavrao revived Maratha power | Third_Battle_of_Panipat; Najib_ad-Dawlah | confirmed |
| Shuja-ud-Daula b. 1732 (aged 28 in 1760) | https://en.wikipedia.org/wiki/Shuja-ud-Daula | confirmed ("the young Nawab") |
| Plassey 23 June 1757 | https://en.wikipedia.org/wiki/Battle_of_Plassey | confirmed |
| Nadir Shah sacked Delhi in 1739 | https://en.wikipedia.org/wiki/Nader_Shah%27s_invasion_of_India | confirmed (Peacock Throne not confirmed in the text read → removed from script) |
| Sher Shah Suri repaired/realigned the road; NH 44 route via Panipat | https://en.wikipedia.org/wiki/Grand_Trunk_Road | confirmed |
| Panipat in Haryana; 29°23′15″N 76°58′12″E | https://en.wikipedia.org/wiki/Panipat | confirmed; used in assets/maps/places.json |

## Map data
- Coastlines: Natural Earth via npm `world-atlas@2` (land-50m), projected with `d3-geo` geoMercator; historical regions are hand-drawn simplified polygons (`assets/series/mughals/regions.json`); every map carries MAP SIMPLIFIED.
- City pins: `assets/maps/places.json` (Panipat from Wikipedia; others standard gazetteer coordinates to 0.01°).

## Archival images (found with web-media-getter's source list: Wikimedia Commons; licence read from Commons extmetadata)
| Shot | Image | Maker / date | Licence | Page |
|---|---|---|---|---|
| s12 (0:47) | Battle of Panipat (20 April 1526), Baburnama of 1598 (1280 px thumbnail) | Mughal court artist, 1598 | Public domain | https://commons.wikimedia.org/wiki/File:Battle_of_Panipat_(20_April_1526)._Baburnama_of_1598.jpg |
| s30 (2:50) | Painting of Ahmad Shah Abdali and his grand wazir Shah Wali Khan, ca. 1760s | Unknown artist | Public domain | https://commons.wikimedia.org/wiki/File:Painting_of_Ahmad_Shah_Abdali_and_his_grand_wazir_Shah_Wali_Khan,_ca.1760%27s.jpg |

The c.1761–1770 detail of Abdali on horseback (Faizabad-style Panipat painting) could not be downloaded (upload.wikimedia.org HTTP 429 on every retry); not used.

## Audio, fonts, code
- Narration: Kokoro-82M v1.0 (ONNX build, `kokoro-onnx`), voice bm_george — local, free. Pronunciation check: faster-whisper `small.en` (local).
- Score and every sound effect synthesised in code (`tools/kit/audio.py`, `tools/ep03/mix.py`); no downloaded audio.
- Fonts from npm: @fontsource/bebas-neue, @fontsource/inter, @fontsource/eb-garamond (SIL OFL).
