# Carry portable course library

Carry (the mathematics and physics website) and the [Carry Education Kit](https://github.com/iandorsey00/carry-education-kit) (the independent course builder/validator/reader) remain distinct projects. Carry is the source of the curriculum; the Kit is the authoring and delivery format. No Kit runtime is needed by the Carry website.

## Course organization

The conversion produces **25 subject courses** preserving the order of all **151 original workspace lessons** and **1,249 original practice problems**, including the five long arithmetic workspaces. Each course uses Education Specification profile 0.2 and contains:

- a start card with prerequisites, two learning paths, and course sequence;
- every original lesson's core ideas, objectives (or a conservative derived objective), original worked example, and relevant notices, applications and studio notes;
- an additional solved example using the first original exercise, followed by all original practice problems;
- targeted supplementary explanations where an original worked example stops short or lacks a concrete calculation;
- one new subject-level synthesis exercise with a worked reference answer and self-assessment checklist;
- source-linked overview excerpts tied to the Carry baseline commit;
- optional static snapshots of Carry's overview diagrams, and typeset images of worked examples with accessible textual steps.

There is also one new guided long-addition digit-grid activity, with a written fallback. The offline library index links each course file and reports original curriculum coverage. A generated `coverage.json` lists every source workspace ID, practice count, and the type of example and visual included.

**New students:** begin with the prerequisite guidance and follow the core idea → example → practice sequence. Use hints, and compare derivations with the reference solutions.

**Returning graduates:** skip to a known lesson and attempt a problem first; return to the example if needed. The final mixed-review exercise asks you to apply more than one idea together. The reader can save a local practice record for later review.

## What transfers, and what does not

| Carry experience | Education Kit representation |
| --- | --- |
| Choice questions | Original options and answer key where there is a single unambiguous correct choice |
| Short numeric answers | Literal accepted text forms; not an algebra engine |
| Other typed mathematical responses | Self-assessment with accepted reference forms, reasoning criteria and hints |
| Arithmetic, matrices, equations, inequalities | Computed answer or reference steps; original source problems retained |
| Staged factoring, systems, derivations | Reference solution with original rows and contextual hints; self-assessed |
| Guided long addition | Kit's existing supported digit-grid widget plus written fallback |
| Figures, slope fields, phase lines, interactive graphs | Static snapshots where captured, with descriptions; full interactivity stays in Carry |
| Scratchpad, games, explorations, capability records | Not part of the lesson export; remain in Carry |

The Kit's reader does not currently provide general mathematical typesetting or all of Carry's validated interaction engines. Plain text or TeX source is retained where necessary, with typeset worked-example images available alongside the accessible steps. Self-assessment is intentionally used instead of claiming automatic symbolic equivalence. Numeric exact-text responses may need the displayed accepted form. Practice records are export-specific and are not Carry website records.

## Regenerate locally

Use a current checkout of the Kit (the conversion was tested with version 0.5.0, commit `4c5802b64620d0e70d63e1245d3cf8db9029a15f`). Install dependencies in that checkout once:

```sh
cd ../carry-education-kit
npm ci
cd ../carry
npm ci
npx playwright install chromium
```

For reproducible release artifacts, use the verified Carry release commit and the documented Kit revision; keep exports outside both repositories. Capture the original overview diagrams and typeset worked examples (optional; a system Chromium executable may be supplied as the second argument):

```sh
npm run courses:figures -- ../carry-course-figures
```

Generate the canonical author packages, then validate and export them through the independent Kit:

```sh
npm run courses:export -- ../carry-course-packages --figures ../carry-course-figures
npm run courses:render -- ../carry-education-kit ../carry-course-packages ../carry-course-reader
```

Omit `--figures` for a text-only export. Use **new** output directories each time; the exporter does not replace existing packages or exported HTML. Open `../carry-course-reader/index.html` in an ordinary browser (or serve the reader directory from a local static server). The individual course HTML files embed the course assets and require no online service. Authors may reopen any subject folder as a canonical package in the Kit's **Learn from a source / Open a package** editor.

In the app, a shared curriculum module keeps navigation and export order synchronized. The export pipeline reads checked-in trusted Carry modules in browser order, not arbitrary downloaded JavaScript. The original lesson source remains the main place to correct imported material; new cross-topic activities are authored in `scripts/course-content/synthesis.js`.

## Review and release

For a full release, run `sh scripts/release.sh --check` (or the version-bump command), and audit both dependency trees with `npm audit`. Use the pinned compatible Kit checkout and run its `npm test`. Then validate all generated courses through the Kit and run the browser QA script for Author Review navigation, embedded-media and answer-handler checks, the learner index on a narrow screen, and the guided digit grid. Learner exports are separate from QA copies. Regenerate the final distribution from the clean release commit so `coverage.json` identifies exactly the source used, rather than a dirty working-tree baseline.

```sh
npm run courses:qa -- ../carry-education-kit ../carry-course-packages ../carry-course-reader
```

The current full visual export includes 151 overview illustrations and 58 typeset worked-example images. All 25 packages validated, and Author Review reported 3,704 passing automated checks and zero failures; self-assessment items do not have deterministic wrong-answer tests. The learner digit-grid activity was completed independently in the browser test.

Automated checks establish coverage and structural correctness, not a complete editorial or mathematical audit. Review advanced definitions, answer equivalence, assumptions, units and edge cases before promoting this source-derived edition as a formal course. A graduate refresher can be useful earlier than a comprehensive degree-level instructional syllabus. Continue expanding the current lessons with proofs, longer exercises, richer diagrams, and reviewed prerequisite/transfer pathways without changing Carry's local-first philosophy.
