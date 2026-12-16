import test from "node:test";
import assert from "node:assert/strict";
import { calendar, dayNotes, longDay } from "./days.mjs";

const wed = new Date(2026, 11, 16, 23, 30); // late on a Wednesday: the next day in UTC
test("day words become the dates they mean, however he spells them", () => {
  assert.equal(longDay(wed), "Wednesday, December 16, 2026");
  assert.match(dayNotes("stopping by tomorrow", wed, wed), /^tomorrow is Thursday, December 17, 2026\.$/);
  for (const t of ["tmrw at 3", "tommorow", "tomorow", "tommorrow"]) assert.match(dayNotes(t, wed, wed), /Thursday, December 17/);
  assert.match(dayNotes("lunch yesterday", wed, wed), /Tuesday, December 15/);
  assert.match(dayNotes("need it by friday", wed, wed), /before was Friday, December 11, 2026, the coming Friday is Friday, December 18, 2026, and the one after that is Friday, December 25/);
  assert.match(dayNotes("wensday works", wed, wed), /before this one was Wednesday, December 9.*coming Wednesday is Wednesday, December 23/);
  assert.match(dayNotes("this weekend", wed, wed), /Saturday, December 19/);
  assert.match(dayNotes("this weekend", new Date(2026, 11, 20, 9), new Date(2026, 11, 20, 9)), /Saturday, December 19/);
});
test("a message from another day is counted from the day he wrote it", () => {
  assert.match(dayNotes("see you tomorrow", new Date(2026, 11, 14, 9), wed), /^When he wrote "see you tomorrow" on Monday, December 14, 2026: tomorrow is Tuesday, December 15, 2026\.$/);
});
test("no day words, no note", () => {
  assert.equal(dayNotes("we sat in the sun and talked about money and monthly fees", wed, wed), "");
});
test("the calendar crosses the year", () => {
  assert.match(calendar(new Date(2026, 11, 30, 12), 4), /today, Wednesday, December 30, 2026\ntomorrow, Thursday, December 31, 2026\nFriday, January 1, 2027/);
});
