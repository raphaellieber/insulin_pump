# Manufacturer simulator review

Reviewed on 28 December 2026 for the Hebrew pump comparison site. The four official demos provide useful comparisons for navigation and feedback. The manufacturers describe them as limited demonstrations. Screen labels, glucose units, software and availability can vary by region. Use the [project's versioned manuals](../README.md#device-practice-and-animated-chapters) and local clinical review for device-specific claims.

## What we could verify

| Model | Evidence and access | Findings for our simulator |
| --- | --- | --- |
| Tandem Mobi | Used the [US browser demo](https://www.tandemdiabetes.com/products/software-apps/virtual-pump-demos/tandem-mobi-simulator). Also checked the [7.9 dashboard guide, chapter 4](https://www.tandemdiabetes.com/docs/default-source/user-guide/technical-user-guide-tandem-mobi-control-iq-7-9-mgdl-en-us-aw1014938.pdf#page=64). | Exercise switched on from Actions. The dashboard retained its automation status and added an activity icon. Scrolling revealed time in range and recent bolus information. Notifications had a badge and dated entries. Next was disabled on the empty bolus screen. Our version now separates activity from automation, disables Next until the fictional entry is valid and links the last **meal record** to the log. A meal record gives no evidence of insulin delivery. |
| t:slim X2 | Reviewed [Tandem's Canadian t:simulator description](https://www.tandemdiabetes.com/en-CA/products/software-apps/virtual-pump-demos) and [US demo chooser](https://www.tandemdiabetes.com/products/software-apps/virtual-pump-demos). The app was not installed. | Optional feature highlights and a glossary support exploration. Our guided exercises already indicated the next action. In free practice, users can now point out and explain individual home controls in Hebrew without activating them. |
| MiniMed 780G | Reviewed the [US virtual pump](https://www.minimed.com/en-us/virtual-pump) and [illustrated exercise sheet](https://www.professional.minimed.com/content/dam/minimed-professional/documents/minimed780g-virtual-pump.pdf.coredownload.inline.pdf). The US and [Canadian](https://www.minimed.com/en-ca/support/product-support/minimed-780g-training/minimed-780g-training-first) demo hosts failed DNS resolution here. | The diagram matches our physical navigation and shortcuts from Home. Up opens Status, Right opens time in range and Down leads to the meal screen. The new guide makes these discoverable. We skip initial programming and CareLink uploads, and keep clinical settings illustrative. |
| Omnipod 5 | Reviewed [Insulet's UK simulator overview](https://www.omnipod.com/en-gb/is-omnipod-right-for-me/omnipod-5-simulator-app) and [Insulet's app listing](https://apps.apple.com/gb/app/omnipod-5-simulator/id1552469689). The app was not installed. | Insulet pairs interactive controller menus with feature explanations. Our guide highlights Pod information, the insulin tab, history, sensor chart and calculator. The separate DASH virtual PDM is a different interface. |

## Regional access

[Tandem Israel](https://www.tandemdiabetes.com/en-IL/products/software-apps/virtual-pump-demos/tandem-mobi-simulator) points to the same Mobi demo as the US page. We link to the Israeli page from practice. [Geffen Medical's Hebrew resources](https://geffenmedical.co.il/omnipod5/resources/) also list the Omnipod 5 simulator. The UK manufacturer page provides direct store links. Store availability and language on a specific phone still need local verification.

## Regression checks

1. In independent practice, select each of the five explanations per model. Only the matching control should light up. Closing the explanation clears the highlight. The guide stays out of the independent cases and guided lessons.
2. In each guided sensor exercise, open the graph and interrupt the signal. The paused simulation skips ahead 30 minutes. Reconnect immediately. A new point appears after a gap. The jump is a teaching example, unrelated to any device alarm delay. Free practice retains its own clock.
3. In Mobi, toggle Exercise, return to Dashboard and check both the activity icon and the automation label. Open the interrupted-meal case and follow the last meal time to the matching log. With no carbs entered, Next should be unavailable.

Run `npm run check` and `npm run e2e` for automated coverage. Before asserting local equivalence, repeat these scenarios against the locally supplied software and record the region, version, units and any navigation differences. Check the two mobile apps and the live 780G separately. Our rehearsal deliberately omits dose calculations, actual delivery, pairing and treatment recommendations.
