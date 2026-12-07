"use strict";

// Check the actual release fields, not just the presence of a version string.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const versionPattern = /^0\.\d+\.\d+-(alpha|beta)\.\d+$/;

function validateMetadata(files) {
  const version = files.app.match(/^const APP_VERSION = "([^"]+)";$/m)?.[1];
  if (!versionPattern.test(version || "")) throw new Error("Invalid or missing APP_VERSION in app.js");
  const expected = [
    ["README version", files.readme.match(/^Version: `([^`]+)`$/m)?.[1]],
    ["footer version", files.html.match(/<span id="appVersion">v([^<]+)<\/span>/)?.[1]],
    ["package.json version", files.pkg.version],
    ["package-lock.json version", files.lock.version],
    ["package-lock.json root package version", files.lock.packages?.[""]?.version]
  ];
  for (const [label, value] of expected) {
    if (value !== version) throw new Error(`${label}: expected ${version}, found ${value ?? "missing"}`);
  }

  // Every local script and stylesheet reference is cache-busted, including any
  // newly added assets whose version query might have been omitted.
  const references = [...files.html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="(\/[^"]+?\.(?:js|css)(?:\?[^"]*)?)"[^>]*>/g)];
  if (!references.length) throw new Error("No local script or stylesheet references found");
  for (const [, reference] of references) {
    if (!reference.endsWith(`?v=${version}`)) throw new Error(`Invalid cache version: ${reference}`);
  }
  return version;
}

function readMetadata() {
  return {
    app: read("app.js"), readme: read("README.md"), html: read("index.html"),
    pkg: JSON.parse(read("package.json")), lock: JSON.parse(read("package-lock.json"))
  };
}

module.exports = { validateMetadata, readMetadata, versionPattern };
if (require.main === module) {
  try {
    const version = validateMetadata(readMetadata());
    console.log(`Release metadata is consistent at ${version}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
