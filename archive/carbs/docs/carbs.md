# Meal carbohydrate calculator

The Hebrew [calculator](https://insulinpump.vercel.app/carbs) is an educational prototype. It estimates carbohydrate grams without calculating doses or sending information to a pump or patient record. A dietitian should check the food selection, nutrient definitions, serving weights, Hebrew labels and examples before patient use.

## Practice and recipes

The [six photo exercises](https://insulinpump.vercel.app/carbs/practice) use the portions in `src/lib/carb-examples.ts`. After estimating the meal, compare it with the ingredients and the calculation. Only a predefined exercise ID goes into the link to a practice device. Each simulator looks up the fictional target rounded to whole grams. Unknown IDs fall back to the usual lesson. The user's estimate, calculator entries, saved meals, images and transcripts are never passed to the simulator.

For a recipe, enter the entire ingredient list, then choose **חלוקת מתכון למנות**. Divide by the number of equal servings or by the final cooked weight excluding the container, and multiply by the amount eaten. The calculation assumes evenly distributed ingredients. Review the ingredients before grouping them. A saved recipe keeps its ingredient list, yield and selected quantity. You can change the quantity or yield later. Recipes cannot be nested.

## Assisted input

- **כתיבה או הכתבה** accepts Hebrew food names, quantities, fractions and common measures. Separate foods with commas. A local parser matches them to the catalog. Dictation uses the browser's Hebrew speech recognizer where available, after an explicit start. The browser may use an external speech service. Typed entry works independently of microphone permission.
- **סריקת תווית** uses Tesseract.js with local Hebrew and English data to suggest values from carbohydrate rows. Scanning can reverse columns, drop a decimal point or miss text. Compare with the photo, choose the number per 100 g and enter the actual portion weight. Manual entry is always available.
- **צילום צלחת** uses the [MobileNet V2 ONNX model](https://huggingface.co/onnx-community/mobilenet_v2_1.0_224/tree/c5903ea5f5bb219f02c85a778af0fedf14f502d8) in a browser worker. It compares predictions on overlapping crops with features from the catalog and maps some direct ImageNet matches. Results can include unrelated foods or omit ingredients. The model cannot measure weight or tell recipes apart. Portions are editable database examples. Users confirm each addition.

The photo tools start only after file selection. Image pixels and recognized text stay in the browser. The first plate scan downloads model weights from Hugging Face and may cache the model locally. OCR and ONNX runtime assets come from this site. The npm lifecycle scripts run `scripts/prepare-carbs.mjs` before development and production builds. To refresh the catalog features, download `onnx/model_fp16.onnx` from the pinned model and run `node scripts/index-plates.mjs path/to/model_fp16.onnx`. Changing the model requires matching changes to the worker's URL, size, preprocessing and cache key.

## Source and calculation

The 125 selected foods come from Israel's Ministry of Health [National Nutrition Database](https://data.gov.il/he/datasets/ministry-health/nutrition-database). The snapshot uses the following resources.

| Table | Published update | Fields used |
|---|---|---|
| [Foods and recipes](https://data.gov.il/he/datasets/ministry-health/nutrition-database/c3cb0630-0650-46c1-a068-82d575c094b2) | October 2022 | `Code`, `shmmitzrach`, `carbohydrates` per 100 g |
| [Weights by food and measure](https://data.gov.il/he/datasets/ministry-health/nutrition-database/755d28c0-75f7-40e1-9c8c-ecdd106f9b2d) | January 2022 | `mmitzrach` matches `Code`, `mida` selects the unit, `mishkal` gives grams |
| [Measures](https://data.gov.il/he/datasets/ministry-health/nutrition-database/98fb46fe-e8de-4067-94d2-b0a8ea4269da) | January 2022 | `smlmida` matches `mida`, `shmmida` gives the label |

Search uses short Hebrew names and source descriptions. Selecting a food shows its original name, code and value. The list omits some measures, including bulk packages and ambiguous serving sizes. Users can always enter grams. A branded food can differ from another product with a similar name. For a specific package the label form accepts total carbohydrate grams per 100 g and the portion weight in grams.

For each item, multiply the portion weight in grams by the carbohydrate value per 100 g, then divide by 100. No separate fiber or sugar adjustment is made. The meal total uses unrounded values. The display rounds to one decimal place and marks very small positive values as below 0.1 g. Half a cup of cooked white rice (code 2721) weighs 79 g using the database cup. At 27.8 g per 100 g, the displayed result is 22 g.

## Maintenance and privacy

Run `node scripts/import-carbs.mjs` to refresh `src/lib/carbs-foods.json` through the government data API. For a local replay, pass a directory containing each full datastore_search JSON response named by resource UUID with a .json extension. Review the diff for changes to names, weights and nutrients. Run `npm run check` and `npm run e2e`. The app serves the checked-in snapshot without a runtime API request.

Meals are stored only after an explicit save. The browser's localStorage key is `carb-meals-v1`. Anyone using that browser profile can see the saved names and items. Deleting a saved meal removes it from the list. Clearing site data removes all saved meals. Catalog items use the source food code and measure label, so opening a meal recalculates it against the current snapshot. Check compatibility with previously saved meals before changing codes or measure names. Label entries retain the user-entered product name, nutrient value and weight. Neither search nor meal details are submitted to the clinic.

## Food artwork

The built-in image generation tool produced four square sprite sheets. The WebP files in `public/carbs/` are indexed left to right, then top to bottom. Related variants can share a picture. The pictures identify foods and do not represent measured portions, preparation state, brand or ingredient details. The fraction controls use separate diagrams. The homepage and calculator use compact, content-hashed assets in `src/app/carbs/images/`. The first 12 tiles are preloaded as `featured.webp`. The other sheets load when needed.

The generation prompts used this shared opening followed by the corresponding rows below.

A single SQUARE photographic sprite sheet, a PERFECT 5 by 5 grid of 25 food catalog thumbnail photos, with five evenly spaced columns and five evenly spaced rows on pure uniform white. No grid lines, no dividers, no words, no letters, no numbers, no logos or decorations. Each subject isolated entire, centered in its own equal square with about 13% white margin around all sides of that square. Consistent slightly elevated 3/4 overhead view of appetizing, realistic Israeli foods, lovely natural daylight, very subtle contact shadows. Loose foods served in a small white ceramic bowl. Accurate luscious texture and vivid color, visually distinct at small scale. Strictly follow order, left to right, exactly one food per cell.

### public/carbs/foods-0.webp

Row 1: round pita pocket bread, whole wheat sliced bread, braided challah, small bread roll, white sliced bread.

Row 2: baguette, rolled laffa flatbread, triangular cheese bourekas pastry with sesame, square matzo cracker, round puffed rice cakes.

Row 3: cooked white rice, cooked brown rice, cooked penne pasta, cooked pearl couscous (ptitim), fine yellow couscous.

Row 4: quinoa, bulgur, golden cornflakes, dry rolled oats, crunchy granola.

Row 5: whole boiled potato, baked sweet potato cut open, french fries, yellow corn cob, creamy mashed potato.

### public/carbs/foods-1.webp

Row 1: red apple, ripe yellow banana, pear, orange cut in half, bunch of purple grapes.

Row 2: red watermelon wedge, cantaloupe wedge, strawberries, peach, fresh mango.

Row 3: fresh pineapple, sliced green kiwi, small tangerine, purple plums, cherries.

Row 4: dried brown dates, raisins, dried apricots, purple fig cut open, pomegranate cut open.

Row 5: red tomato, short green cucumber, orange carrot, avocado half, red bell pepper.

### public/carbs/foods-2.webp

Row 1: hummus dip with olive oil, falafel balls, pale tahini sauce, cooked chickpeas, cooked green lentils.

Row 2: cooked white beans, green peas, fresh Israeli chopped cucumber tomato salad, broccoli, cauliflower.

Row 3: grilled chicken breast, breaded schnitzel, grilled salmon fillet, hard boiled egg cut in half, shakshuka pan.

Row 4: glass of milk, white plain yogurt, cottage cheese, slices of yellow cheese, white soft cheese spread.

Row 5: pink fruit yogurt, glass of chocolate milk, glass of orange juice, glass of cola, glass of apple juice.

### public/carbs/foods-3.webp

Row 1: slice of margherita pizza, hamburger in bun, grilled shawarma meat on plate, sushi rolls, flaky round malawach flatbread.

Row 2: chocolate milk bar broken into squares, dark chocolate broken into squares, chocolate chip cookies, slice of chocolate cake, vanilla ice cream scoop.

Row 3: yellow puffy peanut corn snacks, potato chips, popcorn, small pretzels, rectangular crackers.

Row 4: honey in glass jar, strawberry jam in jar, white sugar cubes, chocolate spread in glass jar, creamy peanut butter in jar.

Row 5: almonds, walnuts, peanuts, green olives, olive oil in small glass cruet.

### Exercise photographs

The built-in image generation tool created the following contact sheet. Its six panels are saved as `src/app/carbs/images/meal-0.webp` through `meal-5.webp`.

Landscape 3:2 contact sheet of SIX professional realistic editorial food photographs. Exactly 2 equal columns and 3 equal rows with no gaps or borders, so every cell is a wide 9:4 horizontal photo. Each image is an overhead photograph of ONE different specified meal, centered in its cell in soft natural window light, realistic scale, appetizing Israeli food on a pale warm beige stone table, slightly rustic teal rim white ceramic plate fully visible in each photo, subtle linen napkin at the side. Do not add any extra food, no labels, text, numbers, logos, hands, no cutlery. Crop-safe, all food in the center of each image with negative space at left and right. Strictly in this order:
TOP LEFT: one small red apple and one small whole yellow banana, on a plate.
TOP RIGHT: two slices of brown whole wheat bread next to a small white ramekin of white cottage cheese and one whole tomato.
MIDDLE LEFT: one half-circle pita (one semicircular half only, straight cut edge clearly visible), with a dollop of hummus and a little chopped cucumber tomato Israeli salad next to it.
MIDDLE RIGHT: a mound of plain cooked white rice, one grilled chicken breast, and some broccoli florets on a dinner plate.
BOTTOM LEFT: one whole round pita, exactly THREE fried falafel balls, a little tahini sauce in a cup and a side of diced cucumber tomato salad, served separately.
BOTTOM RIGHT: a dinner plate of baked salmon with roasted orange sweet potato, beside it two small slices of braided challah bread and a small glass of orange juice.
Make exact regular grid, no collage overlaps.
