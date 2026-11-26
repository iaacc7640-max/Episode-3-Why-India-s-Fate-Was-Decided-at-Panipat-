"""Write episodes/ep03-panipat/review-sheet.md from timing, shots, whisper check and QA results (qa.json)."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(H, '..', '..')); EP = os.path.join(ROOT, 'episodes', 'ep03-panipat')
tm = json.load(open(os.path.join(H, 'timing.json'))); pron = json.load(open(os.path.join(H, 'pron.json')))
wc = {x['id']: x for x in json.load(open(os.path.join(H, 'whisper-check.json')))}
notes = json.load(open(os.path.join(H, 'storyboard-notes.json')))
qa = json.load(open('/tmp/claude-0/ep03/qa.json'))
src = open(os.path.join(H, 'shots.mjs')).read()
T = [(a, float(b), c, d) for a, b, c, d in re.findall(r"\['(s\d\d)', ([\d.]+), '(\w+)', '(\w+)'\]", src)]
mm = lambda t: f"{int(t // 60):02d}:{int(t % 60):02d}"
L = []
L += ["# Review sheet — Ep 3 \"Why India's Fate Was Decided at Panipat\"", "",
      f"Master: 1920×1080, 30 fps, {qa['duration']} s ({mm(qa['duration'])}). Narration 7:44 (Kokoro bm_george, speed 1.0). Loudness {qa['lufs']} LUFS integrated, true peak {qa['tp']} dBTP after the limiter.", ""]
L += ["## 1. Beat table", "", "| Start | Beat | On screen | Narration |", "|---|---|---|---|"]
for b in tm['beats']:
    shots = [s for s in T if s[3] == b['id']]
    st = shots[0][1]
    onscreen = '; '.join(f"{s[0]} {notes.get(s[0], {}).get('m', '')}" for s in shots)
    lines = ' '.join(l['text'] for l in tm['lines'] if l['beat'] == b['id'])
    L.append(f"| {mm(st)} | {b['id']} {b['name']} | {onscreen} | {lines} |")
L += ["", "## 2. Names and the spellings sent to Kokoro (A8)", "",
      "Whisper `small.en` (faster-whisper, local) transcribed every narration line. *Heard* = what Whisper wrote. Names marked **EAR** need your ear: Whisper cannot settle them (British voice drops a final r, or the name is rare).", "",
      "| Name (screen spelling) | Sent to Kokoro | Heard by Whisper (line) | Status |", "|---|---|---|---|"]
ear = {'Nadir': 'EAR (keeps the r as "Nadi-ur")', 'Alamgir': 'EAR (heard "Al-Amjia")', 'Mir Bakhshi': 'EAR (heard "Mia Bakshi")', 'Shuja-ud-Daula': 'EAR (heard "Shujirud Daula")', 'Plassey': 'EAR (not in a heard line test; isolated test heard "Placie")', 'Sadashivrao Bhau': 'EAR (heard "Sadashiv Rao Bao")', 'Hemu': 'EAR (heard "Haemu" = Hay-moo)', 'Babur': 'OK (heard "Barbour" — same sound)', 'Panipat': 'EAR (plain spelling; one line heard "Panapat")', 'Awadh': 'EAR (heard "Awad")', 'Durrani': 'OK (isolated test heard "Durrani")'}
seen = set()
for k, v in pron.items():
    if k.startswith('_') or k in seen: continue
    seen.add(k)
    lines = [l for l in tm['lines'] if re.search(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', l['text'])]
    heard = wc[lines[0]['id']]['heard'][:90] + f" ({lines[0]['id']})" if lines else '— (not spoken)'
    status = ear.get(k, 'OK' if lines and k.split()[0].lower()[:4] in wc[lines[0]['id']]['heard'].lower() else ('—' if not lines else 'EAR'))
    if not lines: continue
    L.append(f"| {k} | {v} | {heard} | {status} |")
L += ["", "## 3. VERIFY list", "", "| Item | Result | Source / note |", "|---|---|---|",
      "| Cession of Punjab 1751–52 (book) | **passed** | Wikipedia (Ahmad Shah Durrani): treaty of 1751–52 'officiating the annexation of Punjab including Multan, Lahore' — script: 'handed over Punjab to buy peace' |",
      "| Abdali's invasion count; mention 1769? | **changed (kept book + hedge)** | Wikipedia lists ~11 invasions (1747–48 … 1769–71). Script keeps the book: 'last major invasion 1766 and 1767, though some sources count one final attempt in 1769'; on screen 'BOOK'S COUNT' + SOURCES DIFFER tag |",
      "| Casualty wording | **passed** | Wikipedia: heavily disputed, ~60,000–70,000 troops believed killed, other estimates higher → 'tens of thousands … still argued over' + ESTIMATE + HISTORIANS DISAGREE |",
      "| Abdali's 1747 rise; Najib Mir Bakhshi 1757; Raghunath Rao Delhi Aug 1757 / Najib left 6 Sep 1757 / Lahore Apr 1758; Vishwasrao afternoon; Mahadji 1771 | **passed** (re-checked) | see sources.md |",
      "| Peacock Throne (Nadir 1739) | **changed** | not confirmed in the text read → 'sacked Delhi and rode home with its treasures' |",
      "| 'Abdali kept fresh troops in reserve' | **changed** | not confirmed in the text read → 'the fighting dragged on into the afternoon, and that was when it turned' |",
      "| Akbar's age | **changed** | Wikipedia says 13; birth date gives 14 → 'only a teenager' |",
      "| 'One of the largest battles of the 18th century' | not used | — |", "",
      "## 4. Judgement calls", "",
      "- **Repo state:** the checkout held only a README — no Episode 1/2 kit, no ahir.pdf. The whole series kit was built in this run (rigs, horse, elephant, cavalry symbols, map engine, regions, places, sets, UI, audio, anchor map, anchor states) and committed before rendering. The book quotes/points were taken from the brief; no verbatim book quote is shown (the box is labelled 'paraphrase').",
      "- **Anchor map:** ep02 state was missing, so the first map (s02) opens on the brief's fallback: 1707 empire in Mughal green, Company pin at Calcutta, land west of the Indus in Persia teal. ep03 end state saved to anchor-states.json.",
      "- **Cold-open question timing:** the verbatim cold open cannot be spoken before 0:18.7 at the allowed 0.95–1.0 speed, so the question lands on screen at 0:14 ('WHY THERE?') and 'WHY THEN?' with the voice.",
      "- **Book's 'Iranian invader' (p. 68)** never used; Abdali is Afghan (Durrani) everywhere.",
      "- **Map borders** are hand-drawn simplified polygons clipped to real Natural Earth coastlines; 'BY 1757' (s40) is a deliberately broad summary of who held what; MAP SIMPLIFIED on every map.",
      "- **Rohillas** shown in Afghan slate once they join Abdali (s50) — they were not part of the Durrani state; the label says ROHILLAS.",
      "- **Vishwasrao's death / Bhau's death** told with objects only (pagadi with pearl in the grass, a falling banner), tragedy grade, no bodies.",
      "- **Company soldier** is the only red-coated figure; all other armies wear their series colours.",
      "- **Archival:** 2 of 74 shots (well under 1 in 8). The c.1761–70 'Abdali on horseback' detail could not be fetched (HTTP 429 from upload.wikimedia.org); the c.1760s portrait was used instead.",
      "- **Narration voice:** kokoro-onnx build of Kokoro-82M v1.0 (same model and voice as Kokoro, ONNX runtime) because it installs from PyPI + GitHub without huggingface.co.",
      "- **HyperFrames lint:** 0 errors; 10 warnings remain (act files 'too large/dense' — each act holds ~15 shots by design so one act = one composition).",
      "- **Telemetry:** `hyperframes telemetry disable` was run; the optional HyperFrames usage note was not sent.",
      "- **YouTube synthetic-content disclosure:** the voice is synthetic; youtube.md flags it.", "",
      "## 5. Skipped / failed", "",
      "- Archival download of the Faizabad-style 'Abdali on horseback' detail — HTTP 429 (rate limit) on every retry; replaced by the c.1760s portrait.",
      "- Google Drive upload — " + qa.get('drive', 'not attempted') + ".",
      "- Many MCP plugin servers failed to connect (proxy 403); none were needed.", "",
      "## 6. A12 checklist", "", "| # | Item | Result | Evidence |", "|---|---|---|---|"]
for row in qa['a12']:
    L.append(f"| {row[0]} | {row[1]} | **{row[2]}** | {row[3]} |")
L += ["", "## 7. Known weak spots", ""] + [f"- {w}" for w in qa['weak']] + ["",
      "## 8. CHANGE TEMPLATE (fill and send all at once)", "", "```", "CHANGES FOR ep03-panipat (send all at once)", "1. [mm:ss] [what is wrong] -> [what I want instead]", "2. ...", "THUMBNAIL: [A or B] + changes", "TITLE: [keep / alternate / new]", "```", ""]
open(os.path.join(EP, 'review-sheet.md'), 'w').write('\n'.join(L))
print('review-sheet written', len(L))
