# Pictures and voice · 30 December 2026

Raphael asked to keep the short films for now and record only the changes. All seven previously silent scenes have matching narration. The longer scripts below are deferred.

**The carbohydrate calculator is off the site** at Raphael's request (30 December 2026). It is kept whole in `archive/carbs`. Please do not link it or put it back unless Raphael asks.

## 1. A more modest picture on the home page

Updated `src/app/images/sunlight.webp`, `public/sunlight.webp` and `public/coast.webp`. Keep shoulders, back and knees covered in future illustrations.

## 2. Longer pump films

The clinical expert asked for fuller films, so a patient who does not feel like reading still gets enough from watching. They should stay interesting and not too long.

`docs/narration/scripts.json` holds a longer text for each of the seven scenes of every pump, about two minutes a pump. Each entry has two forms:

- `text`: what the site shows. After recording, it replaces the scene's text in `src/lib/guides/<pump>.ts`. In those files write model names as the site does today (for example `Tandem t:slim`), and numbers as digits where the page already does.
- `spoken`: the same words with full vowel points, for ElevenLabs. Raphael asked to send the voice Hebrew with ניקוד.

The current illustrations show the sensor and pump on the same side, a dry charging area outside the shower and a new site at each change. Recheck the timing of the cues in `pump-scene.tsx` and the silent playback test in `scripts/e2e.ts` if the films get longer.

## 3. Completed narration corrections

New Noam recordings replace the changed lines. The unchanged speech is retained.

| Scene | Reason |
|---|---|
| Lesson, `pump` | The set is changed every three days |
| `omnipod-5/change`, `tandem-tslim/change`, `tandem-mobi/change`, `minimed-780g/change` | The set or Pod is changed every three days |
| `tandem-tslim/power`, `tandem-mobi/power` | Charging every day during the shower |
| `omnipod-5/meal`, `omnipod-5/auto`, `omnipod-5/water`, `omnipod-5/power` | Corrected the pronunciation of the word for the remote control |

For future recordings, stress the last syllable of שלט (שַׁלָּט, remote control) and the first syllable of קנולה. See the cues in `studio/pump/README.md`. Listen again for כל (kol), טווח (tvakh), מתן (ma-TAN), מנת (me-NAT), מיכל (mey-KHAL), סכמו (sak-MU), משהים (mash-HIM), חמש עשרה (kha-MESH es-RE), and the pump names.

After recording:

1. Put the new texts into the guides and the recordings into `public/audio/<pump>/<scene>.mp3`.
2. Verify every changed transcript against its MP3 before running `npm run audio:index`. The command indexes every scene.
3. Remove the finished scenes from `AWAITING_VOICE` in `src/lib/guides.test.ts`.
4. Raise the `v=` number in `src/components/pump-story.tsx` or `src/components/lesson-player.tsx` for the affected films.

## 4. Step-by-step demonstrations

The demonstrations at `/pumps/<pump>/practice#demo-meal` and related links now place the instructions beside the device on wider screens and below it on phones. Preserve the screen order and wording in `src/lib/demos.ts`, which follow the manufacturers' guides.
