"use strict";
// Load only Carry's checked-in, trusted browser modules, in actual browser order.
// This is an internal authoring tool, not an importer for untrusted JavaScript.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");

function loadCurriculum() {
  const context = vm.createContext({ window: {} });
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  for (const [, file] of html.matchAll(/<script src="\/([^"?]+)\?[^"]+"/g)) {
    if (!/^(practice|courses|core)\//.test(file)) continue;
    vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file, timeout: 5000 });
  }
  const { CarryCurriculum, CarryWorkspaceRegistry, CarryPractice, CarryHowThisWorks, CarryRouter } = context.window;
  const registry = CarryWorkspaceRegistry.create(CarryPractice).registry;
  const groups = [...CarryCurriculum.topicGroups, ...CarryCurriculum.physicsTopicGroups];
  const ids = groups.flatMap(group => group.sections.flatMap(section => section.lessons.map(lesson => lesson.id)));
  if (new Set(ids).size !== ids.length) throw new Error("Duplicate curriculum IDs");
  for (const id of ids) {
    if (!registry[id]?.problems?.length) throw new Error(`Missing or empty workspace: ${id}`);
  }
  const unlisted = Object.values(registry).filter(workspace => workspace?.status !== "planned" && !ids.includes(workspace?.id));
  if (unlisted.length) throw new Error(`Unlisted workspaces: ${unlisted.map(item => item?.id).join(", ")}`);
  return { groups, registry, overview: CarryHowThisWorks, slugify: CarryRouter.slugify };
}

module.exports = { loadCurriculum };
