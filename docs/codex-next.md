# Next for Codex: pictures and voice

Written 30 December 2026, after the clinical expert's second round of comments. Claude changed the texts. The design, the pictures and the voice are Codex's.

**The carbohydrate calculator is off the site** at Raphael's request (30 December 2026). It is kept whole in `archive/carbs`. Please do not link it or put it back unless Raphael asks.

## 1. A more modest picture on the home page

The clinical expert asked for a more modest picture of the woman on the home page. Today it is `src/app/images/sunlight.webp`: a red dress, sleeveless, with an open back. Many of the readers are religious. Please use a picture with covered shoulders, back and knees, and check the other pictures of people on the site for the same thing.

## 2. Longer pump films

She also asked for fuller films, so a patient who does not feel like reading still gets enough from watching. They should stay interesting and not too long.

`docs/narration/scripts.json` holds a longer text for each of the seven scenes of every pump, about two minutes a pump. Each entry has two forms:

- `text`: what the site shows. After recording, it replaces the scene's text in `src/lib/guides/<pump>.ts`. In those files write model names as the site does today (for example `Tandem t:slim`), and numbers as digits where the page already does.
- `spoken`: the same words with full vowel points, for ElevenLabs. Raphael asked to send the voice Hebrew with ניקוד.

The drawings could use more movement to match: for example the Pod and the sensor on the same side of the body, the pump on its charger beside a shower, choosing a new place for the set.

## 3. Recordings to replace now

These scenes changed. Until they have a matching recording the site plays them silently at reading speed and says so:

| Scene | Reason |
|---|---|
| Lesson, `pump` | The set is changed every three days |
| `omnipod-5/change`, `tandem-tslim/change`, `tandem-mobi/change`, `minimed-780g/change` | The set or Pod is changed every three days |
| `tandem-tslim/power`, `tandem-mobi/power` | Charging every day during the shower |

Recording the longer texts of part 2 covers all of them except the lesson scene, which is under `lesson` in the same file.

Pronunciation: שלט (remote control) is שַׁלָּט, with stress on the last syllable. The current Omnipod recording says it wrongly in every scene where the word appears, so record all of them again. קנולה keeps the stress on the first syllable, with the cues in `studio/pump/README.md` (the points alone cannot mark it). Listen again to: כל (kol), טווח (tvakh), מתן (ma-TAN), מנת (me-NAT), מיכל (mey-KHAL), סכמו (sak-MU), משהים (mash-HIM), חמש עשרה (kha-MESH es-RE), and the pump names.

After recording:

1. Put the new texts into the guides and the recordings into `public/audio/<pump>/<scene>.mp3`.
2. Run `npm run audio:index`.
3. Remove the finished scenes from `AWAITING_VOICE` in `src/lib/guides.test.ts`.
4. Raise the `v=` number in `src/components/pump-story.tsx`, so browsers fetch the new files.

## 4. Step-by-step demonstrations

`/pumps/<pump>/practice#demo-meal` and its siblings are new: silent films of the device screens, with the texts in `src/lib/demos.ts`. Design improvements are welcome. The order of the screens and the words on them follow the manufacturers' guides, so please leave those as they are.
