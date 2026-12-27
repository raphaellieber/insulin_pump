// Only link to known counterparts. Never carry an activation token or query into another view.
export const pilotStaff = "/pilot/staff";
const knowledge = "/staff/knowledge";

export function viewSwitch(path: string) {
  const preview = path.match(/^\/staff\/preview\/([\w-]+)$/);
  if (preview) return { staff: false, href: "/staff/patients/" + preview[1] };
  const record = path.match(/^\/staff\/patients\/([\w-]+)$/);
  if (record && record[1] !== "new") return { staff: true, href: "/staff/preview/" + record[1] };

  const staff = path === "/staff" || path.startsWith("/staff/") || path.startsWith(pilotStaff);
  if (staff) {
    const section = path.startsWith(pilotStaff)
      ? path.slice(pilotStaff.length)
      : path.startsWith(knowledge)
        ? path.slice(knowledge.length)
        : null;
    if (section === "/compare") return { staff, href: "/compare" };
    if (section && /^\/(omnipod-5|tandem-tslim|tandem-mobi|minimed-780g)$/.test(section)) {
      return { staff, href: "/pumps" + section };
    }
    return { staff, href: path.startsWith(knowledge) || section === "/pumps" ? "/pumps" : "/" };
  }

  const model = path.match(/^\/pumps\/([\w-]+)(?:\/practice)?$/);
  const suffix = model ? "/" + model[1] : path === "/compare" || path === "/pumps" ? path : "";
  return { staff, href: pilotStaff + suffix };
}
