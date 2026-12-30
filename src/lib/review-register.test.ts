import { describe, expect, it } from "vitest";
import { ruleDigest } from "../../scripts/review-build.mjs";
import { claims, sourceCheck } from "./review-register";
import { decisions, discussionFor } from "./review-decisions";
import checks from "./source-checks.json";
import evidence from "./review-sources.json";

const rules = ruleDigest();
const rows = claims("unapproved revision", rules);

describe("clinical review register", () => {
  it("accounts for each claim once, with resolvable references", () => {
    expect(rows.map((r) => r.id).sort()).toEqual(Object.keys(evidence.items).sort());
    for (const row of rows) {
      expect(row.references.length, row.id).toBeGreaterThan(0);
      for (const ref of row.references) expect(new URL(ref.url).protocol).toBe("https:");
    }
  });

  it("keeps current source checks separate from clinical authorization", () => {
    expect(
      rows
        .filter((r) => r.route === "verified" || r.route === "editorial")
        .map((r) => r.id)
        .sort(),
    ).toEqual(Object.keys(checks).sort());
    for (const row of rows) {
      if (row.route === "editorial") {
        // Text edited since its source check stays open until someone checks it again.
        expect(row.revision).not.toBe(checks[row.id as keyof typeof checks]);
      }
      if (row.route === "verified") expect(row.revision).toBe(checks[row.id as keyof typeof checks]);
      expect(row.status).not.toBe("approved");
      expect(row.checkedOn).toBe(row.route === "verified" ? evidence.checkedOn : null);
    }
  });

  it("reopens unknown, edited, re-sourced and changed-rule claims", () => {
    const item = rows.find((r) => r.route === "verified" && !r.id.startsWith("rule/"))!;
    const rule = rows.find((r) => r.id.startsWith("rule/") && Object.hasOwn(checks, r.id))!;
    expect(sourceCheck({ ...item, id: "unknown" }, rules).route).toBe("editorial");
    expect(sourceCheck({ ...item, text: item.text + "!" }, rules).route).toBe("editorial");
    expect(sourceCheck({ ...item, sources: [] }, rules).route).toBe("editorial");
    expect(sourceCheck(rule, "changed").route).toBe("editorial");
    expect(sourceCheck(item, "changed").route).toBe("verified");
  });

  it("assigns each outstanding decision to exactly one discussion", () => {
    const used = new Set<string>();
    for (const row of rows) {
      const group = discussionFor(row.id, row.route);
      if (row.route === "verified" || row.route === "editorial") {
        expect(group).toBeUndefined();
        continue;
      }
      const topic = row.id.split("/").slice(-2).join("/");
      const matches = decisions.filter((d) => d.owner === row.route && d.topics.includes(topic));
      expect(matches, row.id).toHaveLength(1);
      expect(group).toBe(matches[0]);
      used.add(group!.id);
    }
    expect(used.size).toBe(decisions.length);
  });
});
