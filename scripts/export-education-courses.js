#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { loadCurriculum } = require("./load-curriculum");
const synthesis = require("./course-content/synthesis");

const root = path.resolve(__dirname, "..");
const clean = value => String(value ?? "").replace(/<\/?math>/g, "").trim();
const unique = items => [...new Set(items.map(clean).filter(Boolean))];
const markdown = value => clean(value).replace(/[\\`*_\[\]<>]/g, m => "\\" + m);
const bulletList = items => items.map(item => "- " + markdown(item)).join("\n");
const normalize = value => clean(value).toLowerCase().replace(/[−–—]/g, "-").replace(/π/g, "pi")
  .replace(/θ/g, "theta").replace(/²/g, "^2").replace(/³/g, "^3").replace(/[×·]/g, "*")
  .replace(/\bdegrees?\b|\bdeg\b|°/g, "").replace(/\s+/g, "");
const json = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", { flag: "wx" });
const write = (file, data) => fs.writeFileSync(file, data + "\n", { flag: "wx" });
const code = value => "`" + clean(value).replace(/`/g, "'") + "`";
const matrix = values => "[" + values.map(row => "[" + row.join(", ") + "]").join(", ") + "]";
const section = (heading, items) => items?.length ? "## " + heading + "\n\n" + bulletList(items) + "\n\n" : "";

const prerequisites = {
  "Arithmetic": "No assumed mathematics beyond reading ordinary numbers.",
  "Pre-Algebra": "Arithmetic, fractions, signed numbers and order of operations.",
  "Algebra": "Pre-algebra, especially equations and exponents.",
  "Geometry": "Arithmetic and simple algebra; review coordinates as needed.",
  "Trigonometry": "Geometry, algebra, and the coordinate plane.",
  "Precalculus": "Algebra and basic trigonometry.",
  "Calculus": "Functions, graphs, algebra and trigonometry.",
  "Differential Equations": "Differentiation, integration, algebra, and introductory linear algebra.",
  "Linear Algebra": "Algebra and coordinate geometry.",
  "Complex Analysis": "Complex numbers, calculus, series, and introductory proof writing.",
  "Proofs": "Algebra and basic mathematical notation.",
  "Set Theory": "Proof writing and basic logic.",
  "Number Theory": "Arithmetic, algebra and elementary proof writing.",
  "Graph Theory": "Set notation and elementary proof writing.",
  "Probability": "Fractions, counting and basic algebra.",
  "Statistics": "Arithmetic, algebra and introductory probability.",
  "Real Analysis": "Calculus, sequences, set notation and proof writing.",
  "Topology": "Set theory, functions, proof writing and basic real analysis.",
  "Abstract Algebra": "Set theory, functions and proof writing.",
  "Physics Foundations": "Arithmetic, basic algebra and interpreting graphs.",
  "Mechanics": "Physics foundations, algebra, vectors and basic trigonometry.",
  "Waves": "Mechanics, algebra and trigonometry.",
  "Electricity and Magnetism": "Physics foundations, algebra and vectors.",
  "Thermodynamics": "Physics foundations, energy, and algebra.",
  "Modern Physics": "Physics foundations, mechanics and waves."
};

function selfAssessment(label, referenceAnswer, criteria, hint, feedback) {
  return { id: "answer", label, kind: "self-assessment", referenceAnswer: clean(referenceAnswer),
    criteria: unique(criteria), ...(clean(hint) && { hint: clean(hint) }), ...(clean(feedback) && { feedback: clean(feedback) }) };
}

function exact(label, accepted, hint, feedback) {
  return { id: "answer", label, kind: "exact-text", normalization: "trim", accepted: unique(accepted),
    ...(clean(hint) && { hint: clean(hint) }), ...(clean(feedback) && { feedback: clean(feedback) }) };
}

function concept(problem) {
  const answers = unique([problem.answer, ...(problem.answers || [])]);
  const prompt = clean(problem.prompt);
  const feedback = clean(problem.feedback) || clean(problem.hint);
  if (problem.choices?.length) {
    const options = problem.choices.map((choice, index) => ({
      id: "option-" + (index + 1), label: clean(typeof choice === "object" ? choice.label || choice.value : choice)
    }));
    const correct = problem.choices.flatMap((choice, index) =>
      answers.some(answer => normalize(answer) === normalize(typeof choice === "object" ? choice.value : choice))
        ? [options[index].id] : []);
    if (correct.length === 1) return { prompt, demand: "recognize", parts: [
      { id: "answer", label: "Choose one answer", kind: "single-choice", options, correct,
        hint: clean(problem.hint), feedback }
    ], solution: options.find(option => option.id === correct[0]).label + ". " + feedback };
  }
  // The kit does not implement Carry's expression-equivalence engine. Use
  // self-assessment rather than rejecting equivalent mathematics as incorrect.
  const numeric = answers.every(answer => /^-?\d+(?:\.\d+)?$/.test(answer));
  const reference = answers.join(" or ");
  return { prompt, demand: "apply", parts: [numeric
    ? exact("Enter the number (without units)", answers, problem.hint, feedback)
    : selfAssessment("Write your answer", reference, [
      "Your result agrees with the reference answer or is mathematically equivalent.",
      "You can explain the rule or reasoning used."
    ], problem.hint, feedback)], solution: reference + ". " + feedback };
}

function arithmetic(workspace, { top, bottom }) {
  const type = workspace.type;
  const symbol = { addition: "+", subtraction: "−", multiplication: "×", division: "÷" }[type];
  const prompt = "Calculate " + top + " " + symbol + " " + bottom + (workspace.allowsRemainder ? ". Give the whole-number quotient and remainder." : ".");
  let answer, explanation, hint;
  if (type === "addition" || type === "subtraction") {
    answer = String(type === "addition" ? top + bottom : top - bottom);
    hint = type === "addition" ? "Align place values, add from right to left and carry when needed." : "Align place values, subtract from right to left and regroup when needed.";
    explanation = type === "addition" ? `Check: ${answer} − ${bottom} = ${top}.` : `Check: ${answer} + ${bottom} = ${top}.`;
  } else if (type === "multiplication") {
    answer = String(top * bottom);
    const partials = [...String(bottom)].reverse().map((digit, i) => Number(digit) * 10 ** i * top);
    hint = "Multiply by each place-value part of the second number, then add the partial products.";
    explanation = partials.join(" + ") + " = " + answer + ".";
  } else {
    const quotient = Math.floor(top / bottom), remainder = top % bottom;
    answer = String(quotient);
    hint = "Divide, multiply, subtract and bring down the next digit.";
    explanation = `${bottom} × ${quotient} + ${remainder} = ${top}, with remainder smaller than the divisor.`;
    if (workspace.allowsRemainder) return { prompt, demand: "apply", parts: [
      { ...exact("Whole-number quotient", [answer], hint, explanation), id: "quotient" },
      { ...exact("Remainder", [String(remainder)], "Subtract divisor times quotient from dividend.", explanation), id: "remainder" }
    ], solution: `Quotient ${quotient}, remainder ${remainder}. ${explanation}` };
  }
  return { prompt, demand: "apply", parts: [exact("Result", [answer], hint, explanation)], solution: answer + ". " + explanation };
}

function linear(workspace, problem) {
  const { a, b, c, relation = "=" } = problem;
  if (!a) throw new Error("Linear equation requires nonzero coefficient");
  const rel = {"<=":"≤", ">=":"≥", "<":"<", ">":">", "=":"="}[relation];
  const flip = {"≤":"≥", "≥":"≤", "<":">", ">":"<", "=":"="};
  const coefficient = a === 1 ? "" : a === -1 ? "−" : String(a);
  const lhs = coefficient + "x" + (b === 0 ? "" : b > 0 ? " + " + b : " − " + Math.abs(b));
  const result = (c - b) / a;
  const finalRel = a < 0 ? flip[rel] : rel;
  const answer = `x ${finalRel} ${result}`;
  const explanation = `Subtract ${b} from both sides: ${a}x ${rel} ${c-b}. Divide by ${a}${a<0 && relation!=="=" ? " and reverse the inequality sign" : ""}: ${answer}.`;
  return { prompt: `Solve ${lhs} ${rel} ${c}.`, demand: "apply", parts: [
    selfAssessment("Show your transformations and final result", answer, [
      "Both sides undergo equivalent operations.",
      ...(relation !== "=" && a < 0 ? ["Reverse the inequality sign when dividing by a negative."] : []),
      `Obtain ${answer}.`
    ], "Isolate x by undoing the constant, then the coefficient.", explanation)
  ], solution: explanation };
}

function matrices(problem) {
  const { left, right, operation } = problem;
  const result = operation === "multiply"
    ? left.map(row => right[0].map((_, j) => row.reduce((sum, cell, k) => sum + cell * right[k][j], 0)))
    : left.map((row, i) => row.map((cell, j) => operation === "add" ? cell + right[i][j] : cell - right[i][j]));
  const symbol = { add: "+", subtract: "−", multiply: "×" }[operation];
  if (!symbol) throw new Error("Unknown matrix operation");
  const rule = operation === "multiply" ? "Each entry is a dot product of a row and a column." : "Combine the entries in the same position.";
  const first = operation === "multiply" ? left[0].map((value, i) => `(${value} × ${right[i][0]})`).join(" + ")
    : `${left[0][0]} ${symbol} (${right[0][0]})`;
  const explanation = `${rule} Entry (1,1): ${first} = ${result[0][0]}.`;
  return { prompt: `${clean(problem.prompt)} A = ${matrix(left)}; B = ${matrix(right)}. Find A ${symbol} B.`, demand: "apply", parts: [
    selfAssessment("Write your result matrix", matrix(result), [
      `The result has ${result.length} rows and ${result[0].length} columns.`,
      "Every entry agrees with the reference matrix.", rule
    ], rule, explanation)
  ], solution: `${matrix(result)}. ${explanation}` };
}

function structured(workspace, problem) {
  const instructions = {
    "roots by factoring": "Solve by factoring: ",
    "vertex": "Find the vertex of ",
    "evaluate": "Evaluate ",
    "discriminant": "Use the discriminant to determine the number of real roots: ",
    "quadratic formula": "Solve with the quadratic formula: "
  };
  const prompt = clean(problem.prompt || (problem.equations
    ? "Solve or classify the system: " + problem.equations.join("; ")
    : (workspace.type === "factoring" ? "Factor: " : instructions[problem.method] || "Solve: ") + problem.expression));
  const value = cell => clean(typeof cell === "object" ? (cell.math || cell.answer) : cell);
  const lines = problem.rows.map(row => `${clean(row.label)}: ${value(row.left)} ${clean(row.relation)} ${value(row.right)}`);
  const hints = unique(problem.rows.flatMap(row => [row.left, row.right].filter(cell => typeof cell === "object")
    .flatMap(cell => [cell.hint, ...(cell.hints || [])]).filter(Boolean).map(hint => clean(row.label) + ": " + clean(hint))));
  const extras = [
    ...(problem.domain ? ["Domain: " + problem.domain] : []),
    ...(problem.equilibriumSolutions?.length ? ["Equilibria: " + problem.equilibriumSolutions.join("; ")] : [])
  ];
  const solution = [...lines, ...extras].join("; ");
  const criteria = problem.rows.filter(row => [row.left, row.right].some(cell => typeof cell === "object"))
    .map(row => `${clean(row.label)}: ${value(row.left)} ${clean(row.relation)} ${value(row.right)}`);
  return { prompt, demand: "apply", parts: [
    selfAssessment("Work through the derivation (you can use paper or a scratchpad)", solution,
      unique([...criteria, ...extras]), hints.join(" • "), "Compare your reasoning with the staged reference, including equivalent forms.")
  ], solution, steps: [...lines, ...extras] };
}

function convertProblem(workspace, problem) {
  if (workspace.type === "concept") return concept(problem);
  if (["addition", "subtraction", "multiplication", "division"].includes(workspace.type)) return arithmetic(workspace, problem);
  if (["equation", "inequality"].includes(workspace.type)) return linear(workspace, problem);
  if (workspace.type === "matrix-operation") return matrices(problem);
  if (["factoring", "quadratic", "system", "guided-derivation"].includes(workspace.type)) return structured(workspace, problem);
  throw new Error("Unsupported workspace type: " + workspace.type);
}

function supplementalExample(workspace) {
  // Complete partial legacy illustrations and supply a worked system.
  const examples = {
    "arithmetic.long-multiplication.3x3": ["Add the three partial products: 1482 + 19760 + 74100 = 95342. The answer to 247 × 386 is 95342."],
    "arithmetic.long-division-remainders": ["New example: 865 ÷ 4. The first two quotient digits are 2 and 1, leaving 2 tens. Bring down 5 to make 25; 4 × 6 = 24, leaving 1. Thus 865 = 4 × 216 + 1."],
    "arithmetic.long-division.3x1": ["The quotient is 216. Check by multiplying 216 × 4 = 864."],
    "prealgebra.inequalities": ["New example: −2x ≥ 8. Divide by −2 and reverse the sign: x ≤ −4. Check x = −5 gives 10 ≥ 8; x = 0 does not satisfy the inequality."],
    "algebra.quadratics": ["To solve x² + 5x + 6 = 0, use the factors above: (x + 2)(x + 3) = 0. Thus x = −2 or x = −3. Substitute either value into the original equation to verify."],
    "algebra.systems": ["New example: x + y = 5 and x − y = 1. Add the equations to obtain 2x = 6, so x = 3. Substitute in the first equation: 3 + y = 5, so y = 2. Check the second equation: 3 − 2 = 1."],
    "differential-equations.separable": ["Continue the example: ln|y| = 3x²/2 + C₁, hence y = Ce^(3x²/2) on intervals where y ≠ 0. The constant solution y = 0 also satisfies the ODE. Differentiating the family gives y′ = 3xy."],
    "physics.ideal-gas": ["New example: keep n constant and hold volume fixed. If absolute temperature doubles from 150 K to 300 K for an ideal gas, pressure doubles because P = nRT/V."]
  };
  return examples[workspace.id] || [];
}

function generatedCourse(group, registry, overview, slugify, destination, revisionSource, sourceModified, visuals) {
  const slug = slugify(group.name);
  const id = "carry-" + slug;
  const courseDir = path.join(destination, slug);
  fs.mkdirSync(path.join(courseDir, "reading"), { recursive: true });
  fs.mkdirSync(path.join(courseDir, "sources"), { recursive: true });
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(courseDir, "LICENSE"));
  const course = {
    format: "education-course/0.2", id, revision: 1, title: "Carry — " + group.name, language: "en",
    license: "MIT — Copyright (c) 2026 Ian Dorsey. See LICENSE in the author package.",
    goals: "Review or learn " + group.name + " through Carry’s original explanations, worked examples and practice. Prerequisites: " + prerequisites[group.name],
    objectives: [], banks: ["questions.json"], sources: [{
      id: "carry-source", title: "Carry lesson overview excerpts (base " + revisionSource.slice(0,12) + (sourceModified ? ", local edits included)" : ")"), revision: 1,
      src: "sources/overviews.json", url: "https://github.com/iandorsey00/carry/tree/" + revisionSource
    }], lessons: [],
    completion: { takeaways: ["Return to any lesson for retrieval; a correct response is evidence of practice, not proof of mastery.",
      "Reproduce a worked example unaided, then explain why the method works in a new situation."] }
  };
  const bank = { format: "education-bank/0.2", id: id + "-practice", items: [] };
  const segments = [];
  const coverage = [];
  const introId = id + ".start";
  write(path.join(courseDir,"reading/start.md"), `## How to use this course

**New students:** Read each explanation in order, follow the worked example, then try the practice before revealing hints or reference answers.

**Returning graduates:** Jump to a familiar lesson and try its questions first. Revisit the worked example only when you need it. Save the practice record to resume later.

**Prerequisites:** ${prerequisites[group.name]}

This portable course uses Carry's original curriculum in its original order. The questions include all authored practice problems; mathematical expressions may appear as plain text or TeX source. For example, x^2 means x squared and \\frac{a}{b} means a divided by b. Numeric checks accept the listed text forms; you can compare other equivalent forms yourself. For responses with many valid symbolic forms, compare your own work with the reference rather than treating a string match as proof of correctness. Static figure snapshots, where included, preserve the original visual explanations but do not respond to sliders or drag gestures. The original interactive figures and specialist workspaces are still available in the [Carry website source](https://github.com/iandorsey00/carry). No network connection is required to study this export.

**Course sequence**

${group.sections.map(section => "### " + section.title + "\n\n" + bulletList(section.lessons.map(lesson => lesson.title))).join("\n\n")}

**After the original lessons:** Try the new synthesis problem without looking at the reference answer first.

This is a source-derived learning and review edition, not a complete accredited syllabus or a substitute for instructor assessment. License: MIT, copyright (c) 2026 Ian Dorsey.

## License

${fs.readFileSync(path.join(root, "LICENSE"), "utf8")}`);
  course.lessons.push({id:introId,title: "Start here",cards:[{id:introId+".guide",title:"Choose your learning path",blocks:[{type:"markdown",src:"reading/start.md"}]}]});
  for (const unit of group.sections) for (const lesson of unit.lessons) {
    const workspace = registry[lesson.id], prefix = lesson.id;
    const core = workspace.intro || overview.introCoreItems(workspace);
    if (!core.length || /planned/.test(core[0])) throw new Error("Missing core: " + prefix);
    const objectives = workspace.objectives?.length ? workspace.objectives : [`Explain the central idea of ${lesson.title.toLowerCase()} and apply it to representative problems.`];
    const objectiveIds = objectives.map((description,i) => {
      const oid = prefix + ".objective-" + (i+1);
      course.objectives.push({ id: oid, description: clean(description), priority: "essential" });
      return oid;
    });
    const segment = { id: prefix, text: core.map(clean).join("\n") };
    segments.push(segment);
    const explanationCard = prefix + ".concept";
    const rows = workspace.overview?.workedRows?.length ? workspace.overview.workedRows : overview.introWorkedExampleRows(workspace);
    const exampleItems = rows ? [] : overview.introWorkedExampleItems(workspace);
    const supplement = supplementalExample(workspace);
    const applications = workspace.overview?.applications?.length ? workspace.overview.applications : overview.introApplicationItems(workspace);
    const notices = workspace.overview?.notice?.length ? workspace.overview.notice : workspace.type === "concept"
      ? overview.conceptNoticeItems(workspace) : overview.introWhyItems(workspace);
    const studio = workspace.overview?.studio?.length ? workspace.overview.studio : overview.lessonStudioItems(workspace);
    const converted = workspace.problems.map(p => convertProblem(workspace,p));
    const conceptPath = "reading/" + prefix + "-concept.md";
    const examplePath = "reading/" + prefix + "-example.md";
    write(path.join(courseDir, conceptPath), `**${markdown(unit.title)}**

${section("Learning objectives", objectives)}${section("Core idea", core)}${section("What to notice / why it works", notices)}${section("Where it shows up", applications)}${section("How to approach the work", studio)}`);
    const first = converted[0];
    const sourceExample = rows ? rows.map(row => "- " + code(row.math) + " — " + markdown(row.note)).join("\n") : bulletList(exampleItems);
    // Preserve the overview's existing worked example exactly in substance,
    // then make the first existing exercise an explicitly solved example.
    write(path.join(courseDir, examplePath), `## Worked example from Carry

${sourceExample}

${section("Additional explanation or example", supplement)}## Study a practice example

**Problem:** ${markdown(first.prompt)}

${first.steps ? bulletList(first.steps) : markdown(first.solution)}

Try to reproduce the reasoning before moving to practice. The practice cards retain the original problem set, including this example as a chance for later retrieval.`);
    const cards = [
      { id: explanationCard,title:lesson.title+" — Core idea",objectives:objectiveIds,evidence:[{source:"carry-source",segment:prefix,quote:clean(core[0])}],blocks:[{type:"markdown",src:conceptPath}] },
      { id: prefix+".example",title:lesson.title+" — Worked examples",objectives:objectiveIds,blocks:[{type:"markdown",src:examplePath}] }
    ];
    // Snapshot data is optional. Check filenames rather than allowing a figure
    // manifest to copy arbitrary files from outside its own directory.
    for (const [kind, cardIndex] of [["figure",0],["example",1]]) {
      const image = visuals?.manifest[prefix]?.[kind];
      if (!image) continue;
      const expected = prefix + "-" + kind + ".png";
      if (image.file !== expected) throw new Error("Invalid figure filename for " + prefix);
      fs.mkdirSync(path.join(courseDir,"images"),{recursive:true});
      const src = "images/" + expected;
      fs.copyFileSync(path.join(visuals.directory,expected),path.join(courseDir,src),fs.constants.COPYFILE_EXCL);
      cards[cardIndex].blocks.push({type:"media",kind:"image",src,description:clean(image.description)});
    }
    if (workspace.type === "addition") {
      const config = "reading/" + prefix + "-guided.json";
      json(path.join(courseDir,config), {
        spec:"carry.lesson/v1", id:prefix+".portable-guided",subject:"math",section:"arithmetic",topic:"Arithmetic",
        title:"Practice guided addition",registration:{kind:"long-operation",key:"additionWorkspace"},
        learn:{core:[{type:"paragraph",runs:[{text:"Regroup ten ones as one ten, then repeat at each place."}]}]},
        practice:{engine:"long-addition",response:{kind:"digit-grid",entry:"number",traversal:"guided"},
          problems:[{id:"add-367-485",prompt:{type:"paragraph",runs:[{text:"Add 367 and 485."}]},givens:{top:367,bottom:485}}]}
      });
      const fallback = "reading/" + prefix + "-guided.md";
      write(path.join(courseDir,fallback),"Add 367 + 485. Ones: 7 + 5 = 12, write 2 and carry 1. Tens: 6 + 8 + 1 = 15, write 5 and carry 1. Hundreds: 3 + 4 + 1 = 8. Answer: 852.");
      cards.push({id:prefix+".guided",title:lesson.title+" — Guided digit grid",objectives:objectiveIds,
        blocks:[{type:"widget",widget:"carry.cls",version:1,config,fallback}]});
    }
    for (const [i, convertedProblem] of converted.entries()) {
      const questionId = prefix + ".problem-" + (i+1);
      const p = workspace.problems[i];
      const { prompt, demand, parts } = convertedProblem;
      bank.items.push({ id:questionId,revision:1,prompt,demand,objectives:objectiveIds,
        explanationCard:prefix+".example", ...(p.label ? {tags:[clean(p.label)]}:{}),parts });
      cards.push({ id:questionId+".card",title:lesson.title + " — Practice " + (i+1) + " of " + converted.length,objectives:objectiveIds,
        blocks:[{type:"questions",bank:bank.id,items:[questionId],mode:"practice"}] });
    }
    course.lessons.push({id:prefix,title:lesson.title,cards});
    coverage.push({ id:prefix, title:lesson.title, section:unit.title, type:workspace.type, problems:converted.length,
      overviewWorkedExample: rows ? "rows" : "text", additionalExplanation: supplement.length>0, overviewImage: Boolean(visuals?.manifest[prefix]?.figure), typesetExample: Boolean(visuals?.manifest[prefix]?.example), cards:cards.length });
  }
  const transfer = synthesis[group.name];
  if (!transfer) throw new Error("Missing synthesis exercise: " + group.name);
  const synthesisId = id + ".synthesis";
  const synthesisObjective = synthesisId + ".objective";
  course.objectives.push({ id:synthesisObjective, description:"Connect multiple ideas from " + group.name + " in an unfamiliar problem.", priority:"supporting" });
  bank.items.push({id:synthesisId+".problem",revision:1,demand:"apply",objectives:[synthesisObjective],
    prompt:transfer.prompt,parts:[selfAssessment("Show your reasoning",transfer.answer,transfer.criteria,
      "Identify the relevant definitions or equations before calculating.", "Compare the method as well as the final result.")]});
  course.completion.takeaways.unshift("Revisit the course sequence: " + group.sections.map(section=>section.title).join("; ") + ".");
  course.lessons.push({id:synthesisId,title:"Mixed review — new transfer problem",cards:[
    { id:synthesisId+".card", title:"Apply what you learned", objectives:[synthesisObjective],
      blocks:[{type:"questions",bank:bank.id,items:[synthesisId+".problem"],mode:"practice"}]}
  ]});
  json(path.join(courseDir,"course.json"),course);
  json(path.join(courseDir,"questions.json"),bank);
  json(path.join(courseDir,"sources/overviews.json"),{format:"education-transcript/1",segments});
  return { id, slug, topic:group.name, lessons:coverage, problems:bank.items.length-1, newProblems:1, cards:course.lessons.reduce((n,l)=>n+l.cards.length,0) };
}

function exportCourses(destination, figureDirectory) {
  const { groups, registry, overview, slugify } = loadCurriculum();
  const revisionSource = execFileSync("git", ["rev-parse","HEAD"], { cwd:root, encoding:"utf8" }).trim();
  const sourceModified = Boolean(execFileSync("git", ["status","--porcelain","--","practice","courses","authoring","core","index.html","app.js","styles.css","LICENSE","scripts/course-content","scripts/export-education-courses.js","scripts/load-curriculum.js"], {cwd:root,encoding:"utf8"}).trim());
  const visuals = figureDirectory ? {directory:figureDirectory, manifest:JSON.parse(fs.readFileSync(path.join(figureDirectory,"figures.json"),"utf8"))} : null;
  if (visuals && groups.some(group=>group.sections.some(section=>section.lessons.some(lesson=>!visuals.manifest[lesson.id])))) {
    throw new Error("Figure manifest is incomplete for the current curriculum");
  }
  // Never replace an existing package or a learner export.
  fs.mkdirSync(destination, { recursive: false });
  const courses = groups.map(group => generatedCourse(group,registry,overview,slugify,destination,revisionSource,sourceModified,visuals));
  const manifest = { sourceRevision:revisionSource, sourceModified, profile:"education-course/0.2", courses,
    totals:{ courses:courses.length, lessons:courses.reduce((n,c)=>n+c.lessons.length,0),
      problems:courses.reduce((n,c)=>n+c.problems,0), newProblems:courses.reduce((n,c)=>n+c.newProblems,0), cards:courses.reduce((n,c)=>n+c.cards,0) } };
  json(path.join(destination,"coverage.json"),manifest);
  return manifest;
}

module.exports = { exportCourses, convertProblem };
if (require.main === module) {
  const [destination, options, figureDirectory, ...extra] = process.argv.slice(2);
  if (!destination || extra.length || (options && (options!=="--figures" || !figureDirectory))) {
    console.error("Usage: node scripts/export-education-courses.js <new output directory> [--figures <snapshot directory>]");
    process.exitCode=2;
  } else {
    console.log(JSON.stringify(exportCourses(path.resolve(destination),figureDirectory && path.resolve(figureDirectory)).totals));
  }
}
