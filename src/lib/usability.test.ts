import { describe, expect, it } from "vitest";
import { applyChange, boardSchema, empty, score, tasks, timedOut, type Entry, type Session } from "./usability";

function record(first: Entry = { code: "pass" }): Session {
  return tasks.map((_, i) => i === 0 ? first : { code: "pass" });
}
const hint: Entry = { code: "hint", issue: "silent" };
const fail: Entry = { code: "fail", issue: "display" };
const missing: Entry = { code: "missing" };
const stop: Entry = { code: "stop", issue: "pump" };
const four = Array.from({ length: 4 }, () => record());

describe("anonymous clinic usability protocol", () => {
  it("requires five valid attempts, counts only independent successes, and fails on one failed task", () => {
    expect(score(four).status).toBe("pending");
    expect(score([...four, record(hint)]).status).toBe("pass");
    const result = score([...four.slice(0,3), record(hint), record(hint)]);
    expect(result.status).toBe("fail");
    expect(result.rows[0]).toMatchObject({ pass: 3, hint: 2, status: "fail" });
    expect(result.fixes).toMatchObject([{ task: 1, count: 2, priority: 2 }]);
  });

  it("requests replacement attempts only where missing and prohibits overwriting a full task", () => {
    const board = { revision: 5, rounds: [[...four, record(missing)]] };
    expect(score(board.rounds[0]!).status).toBe("pending");
    expect(applyChange(board, { index: 5, session: record() })).toBeNull();
    expect(applyChange(board, { restart: true })).toBeNull();
    const replacement = record().map((e, i) => i ? null : e);
    const next = applyChange(board, { index: 5, session: replacement })!;
    expect(score(next.rounds[0]!).status).toBe("pass");
    expect(applyChange(next, { index: 4, session: record() })).toBeNull();
    expect(applyChange(next, { index: 6, session: record() })).toBeNull();
  });

  it("puts safety ahead of blockers and hints, freezes the stopped round and retains it on retest", () => {
    const board = { revision: 3, rounds: [[record(hint), record(fail), record()]] };
    const stopped = applyChange(board, { index: 3, session: [null, null, stop, null, null, null] })!;
    const summary = score(stopped.rounds[0]!);
    expect(summary.status).toBe("stop");
    expect(summary.fixes.map(f => f.priority)).toEqual([0,1,2]);
    expect(score([...four, record(stop)]).status).toBe("stop");
    expect(applyChange(stopped, { index: 3, session: record() })).toBeNull();
    const next = applyChange(stopped, { restart: true })!;
    expect(next.rounds).toEqual([stopped.rounds[0], []]);
    expect(boardSchema.parse(JSON.parse(JSON.stringify(next)))).toEqual(next);
  });

  it("enforces the six time limits and permits completion on the boundary", () => {
    expect(tasks.map(t => t.minutes)).toEqual([3,4,4,3,6,4]);
    expect(timedOut(tasks[0]!, { code: "pass", seconds: 180 })).toBe(false);
    expect(timedOut(tasks[0]!, { code: "hint", seconds: 181 })).toBe(true);
    expect(applyChange(empty, { index: 0, session: record({ code: "pass", seconds: 181 }) })).toBeNull();
    expect(applyChange(empty, { index: 0, session: record({ code: "fail", issue: "time", seconds: 181 }) })).toBeTruthy();
  });

  it("rejects arbitrary text, invalid or mismatched reasons, extra fields and incomplete records", () => {
    for (const entry of [
      { code: "pass", name: "demo" }, { code: "pass", seconds: "demo" }, { code: "hint", issue: "resume" },
      { code: "fail", issue: "constructor" }, { code: "fail", issue: "arbitrary text" },
      { code: "stop" }, { code: "hint" }, { code: "missing", issue: "time" },
    ]) {
      expect(applyChange(empty, { index: 0, session: [entry, ...record().slice(1)] })).toBeNull();
    }
    expect(applyChange(empty, { index: 0, session: record(), note: "demo" })).toBeNull();
    expect(applyChange(empty, { index: 0, session: [null, ...record().slice(1)] })).toBeNull();
    expect(applyChange(empty, { index: 0, session: record().slice(1) })).toBeNull();
    expect(applyChange(empty, { index: 0, session: tasks.map(() => missing) })).toBeNull();
  });
});
