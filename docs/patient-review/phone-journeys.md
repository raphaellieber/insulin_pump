# Five simulated phone journeys

These are fictional task scenarios for the Hebrew pilot. The team reproduced the interface behavior in a touch-enabled Edge browser using phone-sized viewports. The possible misunderstandings below are hypotheses for supervised testing. No patient interviews or clinical validation took place.

## 1. Miriam, 79, rarely uses a smartphone

**Task** · Find an introduction without help. At 320 × 640 and 175% text size the only word in the top navigation was ״צוות״ (staff). The three-line menu icon had no visible label and the first lesson link was below the screen. A newcomer could easily choose the staff area.

**Retest** · At 200% the [first screen](phone-start.png) shows a labeled menu and the one-minute lesson. All five [menu destinations](phone-menu.png) fit. The [play button](phone-play.png) is visible without scrolling on the next screen. Ask a participant to find the film without pointing to the menu.

## 2. Dani, 34, is deaf and prefers written explanations

**Task** · Watch silently, then reread the section about the sensor. Opening the full text and selecting a chapter left playback running. The illustration could advance while the reader was still working through its explanation.

**Retest** · At 360 × 740, opening the transcript paused playback. Selecting a heading showed [the matching illustration](phone-reading.png) and kept sound muted. Ask the reader to find a second illustration and resume the film.

## 3. Maya, 16, swims regularly and wants to read with a parent

**Task** · Compare swimming information, then check a specific model and find family information. At 390 × 844, tapping the model name opened the top of its guide. The collapsed water heading started roughly 1,857 pixels down the page.

**Retest** · The [water section](phone-water.png) opened at 80 pixels from the top, with the model name and review status visible. The family link opened the children's section directly. No adult demo answers were required. Ask which model the instructions refer to.

## 4. Amir, 47, is interrupted by a call

**Task** · In the fictional adult questionnaire select both phone and pump controls, then reload before pressing Continue. The previous answers survived but the two selections disappeared.

**Retest** · At 375 × 667 the [resumed question](phone-resume.png) retained both choices. The demo keeps the pending choice for the first unanswered question in the current tab, separate from confirmed answers. Continue confirms it. The signed-in questionnaire still saves when the patient presses Continue. Ask what was saved and who can see it.

## 5. Leah, 62, has difficulty tapping adjacent buttons

**Task** · Try the guided MiniMed meal exercise at 360 × 720 and 150% text. The 42-pixel center key sat between four arrows. The pinned hint covered part of the device and repeated instructions to press the center gave little indication that anything had changed.

**Retest** · The [larger control](phone-keys.png) drove the same simulated key actions through all ten steps. The instructions now describe the purpose of each press. At enlarged text sizes the hint scrolls with the device. Ask the participant to explain what changed after a press without prompting them to tap again.

## Repeat the checks

Run `npm run check` and then `npm run e2e`. The [phone tests](../../scripts/patient-phones.ts) use fictional choices and run against the public demo with no usable clinic database. Test on physical devices with patients before drawing conclusions about comprehension or ease of use.
