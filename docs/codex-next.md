# Voice work waiting · 1 January 2027

The clinical expert's comments of 31 December 2026 changed two film scenes and asked for sound in the demonstrations. Claude changed the text. The recordings are yours.

1. **`omnipod-5/wear`**: the text now lists where the Pod goes on the body.
2. **`tandem-mobi/wear`**: "מדבקת patch" replaces the case. Say patch as in English (פָּאץ׳).
3. **The name Mobi is said wrong in the film.** It is מוֹבִּי: a holam on the first syllable, then "bi". Check every Mobi scene.
4. **Sound in all the step-by-step demonstrations, on every pump** (`/pumps/<pump>/practice#demo-meal` and the rest). None has a recording today. The page is ready: save each step as `public/audio/demos/<pump>/<step id>.mp3`, for example `demos/omnipod-5/meal-1.mp3`. The step ids and texts come from `demosFor` in `src/lib/demos.ts`. Run `npm run audio:index` and the step plays with sound. A demonstration with no recordings plays silently as before, so they can be added one at a time. Start with `meal`.

The clinical expert confirmed on 1 January 2027 that שלט, Mobi and patch are the only words said wrong. Ready text for the voice, with full vowel points:

- `omnipod-5/wear`: אוֹמְנִיפּוֹד חָמֵשׁ הִיא מַשְׁאֵבָה בְּלִי צִינּוֹרִית. אֶת הַחֵלֶק שֶׁנִּקְרָא פּוֹד מַדְבִּיקִים עַל הַבֶּטֶן, עַל הַיָּרֵךְ, עַל גַּב הַזְּרוֹעַ אוֹ עַל הַחֵלֶק הָעֶלְיוֹן שֶׁל הַיַּשְׁבָן. מְבוּגָּרִים יְכוֹלִים לְהַדְבִּיק אוֹתוֹ גַּם עַל הַגַּב הַתַּחְתּוֹן. כְּדֵי לִשְׁמוֹר עַל הַקֶּשֶׁר עִם הַחַיְשָׁן, חָשׁוּב שֶׁיִּהְיֶה בֵּינֵיהֶם קַו רְאִיָּיה.
- `tandem-mobi/wear`: טַנְדֶּם מוֹבִּי הִיא מַשְׁאֵבָה קְטַנָּה בְּלִי מָסָךְ. אֶפְשָׁר לִבְחוֹר צִינּוֹרִית קְצָרָה אוֹ אֲרוּכָּה, לָשִׂים אֶת הַמַּשְׁאֵבָה בַּכִּיס, אוֹ לְהַצְמִיד אוֹתָהּ לַגּוּף בְּעֶזְרַת מַדְבֵּקַת פָּאץ׳.

Scenes 1 and 2 play silently until they are recorded. Then remove them from `AWAITING_VOICE` in `src/lib/guides.test.ts`.

# Pictures and voice · 30 December 2026

Raphael asked to keep the short films for now and record only the changes. All seven previously silent scenes have matching narration. The longer scripts below are deferred.

**The carbohydrate calculator is off the site** at Raphael's request (30 December 2026). It is kept whole in `archive/carbs`. Please do not link it or put it back unless Raphael asks.

## What to do now

Merge `main` first. Claude changed the home page, the simulator and the sleep demonstrations on 30 December 2026, after the clinical expert's comments of that day.

1. **Listen on the live site.** She reported silent parts in the Omnipod and t:slim films ("כל שלושה ימים", "טעינה בכבל") and a wrong שלט. Your recordings of 30 December should fix all of it. Play these with sound, once on a phone and once on a computer: `omnipod-5` (all scenes), `tandem-tslim/change`, `tandem-tslim/power`, `tandem-mobi/change`, `tandem-mobi/power`, `minimed-780g/change` and the lesson scene `pump`. Replace only what still sounds wrong.
2. **Home page.** She asked to remove "האם משאבה מתאימה לי עכשיו", "משפחה ומלווים" and the calculator. One card is left, "מידע לחברי מכבי", as a plain full-width link in `src/app/page.tsx`. Give it a design that suits a single card. Do not add new cards.
3. **Simulator.** She asked to remove everything beside the device: pause, another half hour, sensor connection, phone and reset. The patient simulator now shows only the device, with the manufacturer's links under it (`compact` in `src/app/pumps/[id]/practice/console.tsx`). Please do not bring the controls back. Staff still have them. You may improve the spacing around the device on wide screens.
4. **Sleep demonstrations.** t:slim and Mobi now have three each: once, Sunday to Thursday, and Friday and Saturday. Keep the order, texts and screen labels. The row of topic buttons is longer now, so check that it still reads well on a phone.

Do not record the longer films of part 2 until Raphael asks.

**Off the site, kept in the archive:** `archive/before-choosing` (the pages `/start` and `/family`) and `archive/carbs`. Please do not link them or put them back unless Raphael asks.

Before pushing: `npm run check`, `npm run e2e`, then `scripts/e2e-staff.ts`, `scripts/e2e-usability.ts` and `scripts/e2e-journey.ts` with `npx tsx`. Fetch and merge again, and never force push.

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
