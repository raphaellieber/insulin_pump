export const MAX_LENGTH = 20_000;

/** The page a comment is about, without the parts of an address that identify a patient. */
export function pageLabel(path: string): string {
  const clean = path.split(/[?#]/)[0]!.slice(0, 100);
  if (/^\/p\//.test(clean)) return "/p/*";
  if (/^\/staff\/patients\/(?!new$)./.test(clean)) return "/staff/patients/*";
  return /^\/[\w/-]*$/.test(clean) ? clean : "?";
}
