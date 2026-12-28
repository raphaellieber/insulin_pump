import { expect, test } from "vitest";
import { pageLabel } from "./feedback";

test("a comment never stores a personal link or a patient's file", () => {
  expect(pageLabel("/staff/preview/7f3e-11?tab=1")).toBe("/staff/preview/*");
  expect(pageLabel("/pilot/staff/tandem-mobi")).toBe("/pilot/staff/tandem-mobi");
  expect(pageLabel("/p/aB3_secret-token")).toBe("/p/*");
  expect(pageLabel("/p/aB3/more?x=1")).toBe("/p/*");
  expect(pageLabel("/staff/patients/7f3e-11")).toBe("/staff/patients/*");
});

test("other pages keep their address", () => {
  for (const path of ["/", "/pumps/omnipod-5", "/questionnaire/open", "/staff/patients/new"]) expect(pageLabel(path)).toBe(path);
  expect(pageLabel("/lab?meal=example")).toBe("/lab");
  expect(pageLabel("/family/123")).toBe("?");
  expect(pageLabel("/compare?a=b#c")).toBe("/compare");
  expect(pageLabel("not a page")).toBe("?");
});
