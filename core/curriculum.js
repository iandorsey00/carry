// Shared ordered curriculum for browser navigation and portable course exports.
(function exposeCarryCurriculum(root, factory) {
  const api = factory(root.CarryCourses || {});
  root.CarryCurriculum = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis, function createCurriculum(courses) {
  const differentialEquationsCourse = courses["differential-equations"];

  const topicGroups = [
    {
      name: "Arithmetic",
      sections: [
        {
          title: "Whole Numbers",
          lessons: [
            { id: "arithmetic.place-value", title: "Place value" },
            { id: "arithmetic.number-sense", title: "Number sense" },
            { id: "arithmetic.long-addition.3x3", title: "Long addition" },
            { id: "arithmetic.long-subtraction.3x3", title: "Long subtraction" },
            { id: "arithmetic.long-multiplication.3x3", title: "Long multiplication" },
            { id: "arithmetic.long-division.3x1", title: "Long division" },
            { id: "arithmetic.long-division-remainders", title: "Long division with remainders" },
            { id: "arithmetic.estimation", title: "Estimation and checking" }
          ]
        },
        {
          title: "Number Systems",
          lessons: [
            { id: "arithmetic.integers", title: "Integers" },
            { id: "arithmetic.fractions", title: "Fractions" },
            { id: "arithmetic.decimals", title: "Decimals" },
            { id: "arithmetic.percents", title: "Percents" },
            { id: "arithmetic.ratios", title: "Ratios" },
            { id: "arithmetic.factors-multiples-primes", title: "Factors, multiples, primes" },
            { id: "arithmetic.order-of-operations", title: "Order of operations" },
            { id: "arithmetic.word-problems", title: "Word problems" },
            { id: "arithmetic.mixed-review", title: "Mixed review" }
          ]
        }
      ]
    },
    {
      name: "Pre-Algebra",
      sections: [
        {
          title: "Foundations",
          lessons: [
            { id: "prealgebra.integers", title: "Integers" },
            { id: "prealgebra.expressions", title: "Expressions" },
            { id: "prealgebra.equations", title: "Equations" },
            { id: "prealgebra.inequalities", title: "Inequalities" },
            { id: "prealgebra.exponents", title: "Exponents" },
            { id: "prealgebra.coordinate-plane", title: "Coordinate plane" }
          ]
        }
      ]
    },
    {
      name: "Algebra",
      sections: [
        {
          title: "Algebra I",
          lessons: [
            { id: "algebra.linear-equations", title: "Linear equations" },
            { id: "algebra.systems", title: "Systems" },
            { id: "algebra.polynomials", title: "Polynomials" },
            { id: "algebra.factoring", title: "Factoring" },
            { id: "algebra.rational-expressions", title: "Rational expressions" },
            { id: "algebra.quadratics", title: "Quadratics" }
          ]
        }
      ]
    },
    {
      name: "Geometry",
      sections: [
        {
          title: "Euclidean Geometry",
          lessons: [
            { id: "geometry.angles", title: "Angles" },
            { id: "geometry.triangles", title: "Triangles" },
            { id: "geometry.circles", title: "Circles" },
            { id: "geometry.area-volume", title: "Area and volume" },
            { id: "geometry.coordinate", title: "Coordinate geometry" },
            { id: "geometry.proof-basics", title: "Proof basics" }
          ]
        }
      ]
    },
    {
      name: "Trigonometry",
      sections: [
        {
          title: "Trigonometry",
          lessons: [
            { id: "trigonometry.unit-circle", title: "Unit circle" },
            { id: "trigonometry.right-triangles", title: "Right triangles" },
            { id: "trigonometry.graphs", title: "Graphs" },
            { id: "trigonometry.identities", title: "Identities" },
            { id: "trigonometry.inverse", title: "Inverse trig" }
          ]
        }
      ]
    },
    {
      name: "Precalculus",
      sections: [
        {
          title: "Functions and Models",
          lessons: [
            { id: "precalculus.functions", title: "Functions" },
            { id: "precalculus.transformations", title: "Transformations" },
            { id: "precalculus.polynomial-rational", title: "Polynomial and rational functions" },
            { id: "precalculus.exponential-log", title: "Exponential and log functions" },
            { id: "precalculus.sequences", title: "Sequences" },
            { id: "precalculus.complex-numbers", title: "Complex numbers" }
          ]
        }
      ]
    },
    {
      name: "Calculus",
      sections: [
        {
          title: "Calculus",
          lessons: [
            { id: "calculus.limits", title: "Limits" },
            { id: "calculus.derivatives", title: "Derivatives" },
            { id: "calculus.integrals", title: "Integrals" },
            { id: "calculus.applications", title: "Applications" },
            { id: "calculus.series", title: "Series" }
          ]
        }
      ]
    },
    {
      name: "Differential Equations",
      kind: "course",
      level: differentialEquationsCourse?.level || "University course",
      description: differentialEquationsCourse?.description || "A sequenced first course in ordinary differential equations.",
      sections: differentialEquationsCourse?.sections || []
    },
    {
      name: "Linear Algebra",
      sections: [
        {
          title: "Vectors and Matrices",
          lessons: [
            { id: "linear-algebra.vectors", title: "Vectors" },
            { id: "linear-algebra.matrices", title: "Matrices" },
            { id: "linear-algebra.matrix-addition-subtraction", title: "Matrix addition and subtraction" },
            { id: "linear-algebra.matrix-multiplication", title: "Matrix multiplication" },
            { id: "linear-algebra.vector-spaces", title: "Vector spaces" }
          ]
        },
        {
          title: "Linear Maps",
          lessons: [
            { id: "linear-algebra.transformations", title: "Transformations" },
            { id: "linear-algebra.determinants", title: "Determinants" }
          ]
        },
        {
          title: "Structure and Dynamics",
          lessons: [
            { id: "linear-algebra.eigenvalues", title: "Eigenvalue intuition" },
            { id: "linear-algebra.eigenvectors-guided", title: "Eigenvalues and eigenvectors" }
          ]
        }
      ]
    },
    {
      name: "Complex Analysis",
      sections: [
        {
          title: "Functions of a Complex Variable",
          lessons: [
            { id: "complex-analysis.complex-functions", title: "Complex functions" },
            { id: "complex-analysis.analytic-functions", title: "Analytic functions" },
            { id: "complex-analysis.contour-integrals", title: "Contour integrals" },
            { id: "complex-analysis.power-series", title: "Power series" },
            { id: "complex-analysis.residues", title: "Residues" }
          ]
        }
      ]
    },
    {
      name: "Proofs",
      sections: [
        {
          title: "Proof Writing",
          lessons: [
            { id: "proofs.logic", title: "Logic" },
            { id: "proofs.quantifiers", title: "Quantifiers" },
            { id: "proofs.induction", title: "Induction" },
            { id: "proofs.contradiction", title: "Contradiction" },
            { id: "proofs.construction", title: "Construction" },
            { id: "proofs.counterexamples", title: "Counterexamples" }
          ]
        }
      ]
    },
    {
      name: "Set Theory",
      sections: [
        {
          title: "Sets and Relations",
          lessons: [
            { id: "set-theory.sets-notation", title: "Sets and notation" },
            { id: "set-theory.subsets", title: "Subsets and power sets" },
            { id: "set-theory.operations", title: "Union and intersection" },
            { id: "set-theory.cartesian-relations", title: "Products and relations" },
            { id: "set-theory.functions", title: "Functions as maps" },
            { id: "set-theory.countability", title: "Countability" }
          ]
        }
      ]
    },
    {
      name: "Number Theory",
      sections: [
        {
          title: "Divisibility and Congruence",
          lessons: [
            { id: "number-theory.divisibility", title: "Divisibility" },
            { id: "number-theory.primes", title: "Primes and factorization" },
            { id: "number-theory.gcd-lcm", title: "GCD and LCM" },
            { id: "number-theory.euclidean-algorithm", title: "Euclidean algorithm" },
            { id: "number-theory.modular-arithmetic", title: "Modular arithmetic" },
            { id: "number-theory.congruences", title: "Congruences" }
          ]
        }
      ]
    },
    {
      name: "Graph Theory",
      sections: [
        {
          title: "Graphs and Networks",
          lessons: [
            { id: "graph-theory.vertices-edges", title: "Vertices and edges" },
            { id: "graph-theory.paths-cycles", title: "Paths and cycles" },
            { id: "graph-theory.degree", title: "Degree" },
            { id: "graph-theory.trees", title: "Trees" },
            { id: "graph-theory.connectedness", title: "Connectedness" }
          ]
        }
      ]
    },
    {
      name: "Probability",
      sections: [
        {
          title: "Chance and Counting",
          lessons: [
            { id: "probability.sample-spaces", title: "Sample spaces" },
            { id: "probability.basic-probability", title: "Basic probability" },
            { id: "probability.counting", title: "Counting" },
            { id: "probability.conditional-probability", title: "Conditional probability" },
            { id: "probability.random-variables", title: "Random variables" }
          ]
        }
      ]
    },
    {
      name: "Statistics",
      sections: [
        {
          title: "Data and Inference",
          lessons: [
            { id: "statistics.data-summaries", title: "Data summaries" },
            { id: "statistics.center-spread", title: "Center and spread" },
            { id: "statistics.displays", title: "Data displays" },
            { id: "statistics.variance-standard-deviation", title: "Variance and standard deviation" },
            { id: "statistics.normal-distribution", title: "Normal distribution" },
            { id: "statistics.binomial-distribution", title: "Binomial distribution" },
            { id: "statistics.correlation-regression", title: "Correlation and regression" },
            { id: "statistics.confidence-intervals", title: "Confidence intervals" },
            { id: "statistics.sampling-inference", title: "Sampling and inference" }
          ]
        }
      ]
    },
    {
      name: "Real Analysis",
      sections: [
        {
          title: "Analysis",
          lessons: [
            { id: "real-analysis.sets", title: "Sets" },
            { id: "real-analysis.sequences", title: "Sequences" },
            { id: "real-analysis.limits", title: "Limits" },
            { id: "real-analysis.continuity", title: "Continuity" },
            { id: "real-analysis.differentiation", title: "Differentiation" },
            { id: "real-analysis.integration", title: "Integration" }
          ]
        }
      ]
    },
    {
      name: "Topology",
      sections: [
        {
          title: "Spaces and Continuity",
          lessons: [
            { id: "topology.open-sets", title: "Open sets" },
            { id: "topology.closed-sets", title: "Closed sets" },
            { id: "topology.metric-spaces", title: "Metric spaces" },
            { id: "topology.bases", title: "Bases" },
            { id: "topology.continuity", title: "Continuity" },
            { id: "topology.compactness", title: "Compactness" },
            { id: "topology.connectedness", title: "Connectedness" },
            { id: "topology.homeomorphisms", title: "Homeomorphisms" }
          ]
        }
      ]
    },
    {
      name: "Abstract Algebra",
      sections: [
        {
          title: "Algebraic Structures",
          lessons: [
            { id: "abstract-algebra.groups", title: "Groups" },
            { id: "abstract-algebra.rings", title: "Rings" },
            { id: "abstract-algebra.fields", title: "Fields" },
            { id: "abstract-algebra.homomorphisms", title: "Homomorphisms" },
            { id: "abstract-algebra.examples-counterexamples", title: "Examples and counterexamples" }
          ]
        }
      ]
    }
  ];

  const physicsTopicGroups = [
    {
      name: "Physics Foundations",
      sections: [
        {
          title: "Measurement and Models",
          lessons: [
            { id: "physics.units", title: "Units and dimensions" },
            { id: "physics.scalars-vectors", title: "Scalars and vectors" },
            { id: "physics.graphs", title: "Graphs and models" }
          ]
        }
      ]
    },
    {
      name: "Mechanics",
      sections: [
        {
          title: "Motion and Forces",
          lessons: [
            { id: "physics.kinematics", title: "Kinematics" },
            { id: "physics.forces", title: "Forces" },
            { id: "physics.energy", title: "Energy" },
            { id: "physics.momentum", title: "Momentum" }
          ]
        }
      ]
    },
    {
      name: "Waves",
      sections: [
        {
          title: "Oscillations and Waves",
          lessons: [
            { id: "physics.oscillations", title: "Oscillations" },
            { id: "physics.waves", title: "Wave properties" },
            { id: "physics.sound", title: "Sound" }
          ]
        }
      ]
    },
    {
      name: "Electricity and Magnetism",
      sections: [
        {
          title: "Charge and Circuits",
          lessons: [
            { id: "physics.charge-fields", title: "Charge and fields" },
            { id: "physics.circuits", title: "Circuits" },
            { id: "physics.magnetism", title: "Magnetism" }
          ]
        }
      ]
    },
    {
      name: "Thermodynamics",
      sections: [
        {
          title: "Heat and Matter",
          lessons: [
            { id: "physics.temperature-heat", title: "Temperature and heat" },
            { id: "physics.ideal-gas", title: "Ideal gas law" }
          ]
        }
      ]
    },
    {
      name: "Modern Physics",
      sections: [
        {
          title: "Modern Ideas",
          lessons: [
            { id: "physics.quantum", title: "Quantum basics" },
            { id: "physics.relativity", title: "Relativity basics" }
          ]
        }
      ]
    }
  ];

  return { topicGroups, physicsTopicGroups };
});
