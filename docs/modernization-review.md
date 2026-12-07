# Carry modernization assessment

Assessment of Carry `0.1.0-beta.52` (baseline `0d7b9904993eb8395c7bedf220609cdacfabca80`) alongside the standalone Carry Education Kit `0.5.0` (baseline `4c5802b64620d0e70d63e1245d3cf8db9029a15f`).

## Recommendation

**Modernize incrementally, not by rewriting the app or adding AI at runtime.** The fact that an earlier GPT helped write parts of this code does not make it obsolete. The regressions were green before work began, the site is build-free, its local data and keyboard-first interaction are important design commitments, and validated CLS already gives authors a declarative migration path. Retain those strengths.

## Findings addressed in this change

| Finding | Action |
| --- | --- |
| Course ordering was embedded in the large UI controller; a separate exporter would risk drifting from the app. | Move the existing ordered topic catalog into a small shared curriculum module, preserving browser order and URLs. Use the actual script loading order and registry for the converter. |
| The previous lesson QA enumerated practice sections and omitted five registered long-operation workspaces (80 problems). | Use the shared curriculum and registry, assert that every workspace is represented, and inspect arithmetic operands/divisors. Current gate covers 151 workspaces and 1,249 original problems. |
| Eigenvector descriptions conflated orientation with an invariant one-dimensional span. | Clarify the nonzero-vector requirement and negative/zero eigenvalues in the two relevant lessons, overview and figure caption; remove an ambiguous quiz prompt. |
| Carry had high-quality local practice but a separate portable course workflow was not connected to the whole curriculum. | Generate canonical profile 0.2 packages and the offline library from source; retain existing worked examples, practice questions, figure snapshots, and add explicit solved examples and cross-topic review. |

## Verification

- Before changes: Carry's generated CLS, 146-workspace legacy QA, 27 unit tests, and 35 browser tests passed.
- After changes: generated CLS, all 151 workspaces and 1,249 original problems, 30 unit tests, and all 35 browser tests passed.
- The Kit's 63 automated unit/integration tests passed. Carry's production dependency audit and the Kit's full npm audit returned no known vulnerabilities at check time (not a comprehensive security audit).
- All 25 canonical course packages validated and rendered through the Kit. Author Review: 3,704 automated checks passed, none failed; the new digit-grid exercise was separately completed in the learner browser, and the library was checked at a narrow viewport.

## Release preparation

The beta.53 full release cycle also checks npm package and lockfile versions and every locally loaded script/stylesheet cache key before and after a version change. A dedicated metadata-only command provides a quick check for proportional releases. The website remains build-free, and portable-course exports stay outside the website and independent Kit repositories.

## Priorities for future work

1. **Educational correctness before wider publication.** Review the advanced material for hypotheses, counterexamples, domain and boundary conditions, units and multiple valid solutions. Existing and generated answer structures need expert review, not merely an automated passing flag. Add concept explanations and proofs rather than expanding the quiz count indiscriminately.
2. **Continue the already planned module extraction.** The UI controller still exceeds 11,000 lines and CSS is nearly 5,000 lines. Extract one tested concern at a time (workspace rendering, answer normalization, scratchpad, persistence and authoring). Avoid introducing a framework solely because it is newer. Keep direct-route, mobile, dark-mode and keyboard tests as regression gates.
3. **Grow semantic CLS coverage with small pilots.** Assess which legacy lesson engines can be moved into the versioned data-only catalog. Keep bespoke interactions where the schema cannot yet represent them faithfully. Keep the Kit independent; if it later adds safe native mathematical notation, more declarative widgets or symbolic equivalence, adopt those through the published profile rather than embedding executable Carry code.
4. **Make course QA reproducible and continuous.** Add the full test gate and portable package coverage to CI, check dependency updates and audit results on a regular cadence, review browser support and accessibility, and track content changes and package revs. Keep learner data local and exportable. Do not silently merge website and per-course practice records.
5. **Improve deliberate practice.** Expand the initial course synthesis items into deliberate retrieval and transfer sets. Offer students a prerequisites-first path and graduates a question-first path; no timer, shame, pressure or opaque scores.

The portable courses are a source-derived first edition and a useful review/study companion, not a comprehensive instructional accreditation claim. See [Portable courses](portable-courses.md) for the package contract, generation procedure, limits and quality gates.
