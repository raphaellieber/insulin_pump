export const MAX_LENGTH = 20_000;

/** The page a comment is about, without the parts of an address that identify a patient. */
export function pageLabel(path: string): string {
  const clean = path.split(/[?#]/)[0]!.slice(0, 100);
  if (["/carbs", "/carbs/practice", "/lab", "/family", "/start", "/visit", "/israel", "/staff/evidence"].includes(clean)) return clean;
  if (/^\/staff\/preview\//.test(clean)) return "/staff/preview/*";
  if (/^\/pilot\/staff(?:\/(?:pumps|compare|omnipod-5|tandem-tslim|tandem-mobi|minimed-780g))?$/.test(clean)) return clean;
  if (/^\/p\//.test(clean)) return "/p/*";
  if (/^\/staff\/patients\/(?!new$)./.test(clean)) return "/staff/patients/*";
  if (/^\/(?:learn|compare|pumps|questionnaire(?:\/(?:open|done))?|patient\/login|staff(?:\/(?:login|rules|patients\/new|knowledge))?)?$/.test(clean)) return clean;
  if (/^\/(?:pumps|staff\/knowledge)\/(?:omnipod-5|tandem-tslim|tandem-mobi|minimed-780g|cases|compare|timeline)(?:\/practice)?$/.test(clean)) return clean;
  return "?";
}
