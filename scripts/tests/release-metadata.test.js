"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { validateMetadata, readMetadata } = require("../release-metadata");

test("release metadata agrees across the website and npm lockfile", () => {
  assert.match(validateMetadata(readMetadata()), /^0\./);
});

test("metadata gate rejects a stale package version and omitted cache-busting", () => {
  const stale = readMetadata();
  stale.lock.packages[""].version = "0.0.0-beta.0";
  assert.throws(() => validateMetadata(stale), /root package version/);
  const unversioned = readMetadata();
  unversioned.html = unversioned.html.replace(/(src="\/app\.js)\?v=[^"]+/, "$1");
  assert.throws(() => validateMetadata(unversioned), /Invalid cache version: \/app\.js/);
});
