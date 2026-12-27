import test from "node:test";
import assert from "node:assert/strict";
import {
  cleanString,
  isValidEmail,
  isValidHttpUrl,
  isValidObjectId,
  parsePositiveInteger,
} from "../utils/validators.js";

test("email validation accepts normal addresses and rejects malformed values", () => {
  assert.equal(isValidEmail("guest@example.com"), true);
  assert.equal(isValidEmail(" guest@example.com "), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail(null), false);
});

test("URL validation only accepts http and https", () => {
  assert.equal(isValidHttpUrl("https://res.cloudinary.com/demo/image.jpg"), true);
  assert.equal(isValidHttpUrl("http://localhost:5000/image.jpg"), true);
  assert.equal(isValidHttpUrl("javascript:alert(1)"), false);
  assert.equal(isValidHttpUrl("data:image/png;base64,abc"), false);
});

test("numeric and identifier validation is strict", () => {
  assert.equal(parsePositiveInteger("4"), 4);
  assert.equal(parsePositiveInteger("4.5"), null);
  assert.equal(parsePositiveInteger(0), null);
  assert.equal(parsePositiveInteger(-2), null);
  assert.equal(isValidObjectId("64b7f0c2a1b2c3d4e5f60718"), true);
  assert.equal(isValidObjectId("../../etc/passwd"), false);
});

test("string cleaning trims input and normalizes non-strings", () => {
  assert.equal(cleanString("  Table 12  "), "Table 12");
  assert.equal(cleanString(null), "");
  assert.equal(cleanString({}), "");
});
