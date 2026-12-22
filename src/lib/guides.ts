import type { Guide } from "./guide-types";
import { minimed780g } from "./guides/minimed-780g";
import { omnipod5 } from "./guides/omnipod-5";
import { tandemMobi } from "./guides/tandem-mobi";
import { tandemTslim } from "./guides/tandem-tslim";
import type { PumpId } from "./pump-types";

/** Daily life with each pump. Draft text; research/guide-*.json holds the full notes behind it. */
export const GUIDES: Record<PumpId, Guide> = {
  "omnipod-5": omnipod5,
  "tandem-tslim": tandemTslim,
  "tandem-mobi": tandemMobi,
  "minimed-780g": minimed780g,
};
