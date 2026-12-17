import test from "node:test";
import assert from "node:assert/strict";
import { emailPath, phoneNumber, strong, insertDigits, demo } from "../components/auth.ts";

test("email branch follows the Figma example and normalizes case", () => {
  assert.equal(emailPath(" Aanya@example.com "), "login");
  assert.equal(emailPath("new.creator@example.com"), "register");
  for (const invalid of ["aanya.kapoor", "@site.com", "a@@x.com", "a@b..com", "a@b"]) {
    assert.equal(emailPath(invalid), null);
  }
});
test("Indian phone numbers accept formatted and national input", () => {
  for (const number of ["9876543210", "+91 98765 43210", "919876543210"]) {
    assert.equal(phoneNumber(number), "+91 98765 43210");
  }
  assert.equal(phoneNumber("98765a3210"), null);
  assert.equal(phoneNumber("987654321"), null);
});
test("password requires all four conditions", () => {
  for (const invalid of ["a1!", "weak1234", "letters!", "1234567!", "abc1234 "]) {
    assert.equal(strong(invalid), false);
  }
  assert.ok(strong("abc1234!"));
  assert.ok(strong(demo.password));
});
test("OTP paste overwrites the row and partial input respects focus", () => {
  const empty = Array(6).fill("");
  assert.equal(insertDigits(empty, 3, "123 456").next.join(""), demo.code);
  assert.deepEqual(insertDigits(empty, 2, "x45"), { next: ["","","4","5","",""], focus: 4 });
  assert.equal(insertDigits(empty, 5, "89").next.length, 6);
  assert.ok(empty.every(d => !d));
});
