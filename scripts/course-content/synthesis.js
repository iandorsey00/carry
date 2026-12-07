"use strict";

// New transfer exercises, distinct from the imported Carry questions.
// Each has an explicit reference and checklist; they are not machine-graded.
module.exports = {
  "Arithmetic": {
    prompt: "A shop has 6 packs of 18 pencils. It sells 25% of its stock. How many pencils remain? Estimate first, then calculate exactly and check.",
    answer: "6 × 18 = 108 pencils. One quarter of 108 is 27, so 108 − 27 = 81 remain. Estimate: 6 × 20 = 120, then three quarters is 90, reasonably close to 81.",
    criteria: ["Find the original stock of 108.", "Interpret 25% as one quarter.", "Subtract 27 and verify 81 is plausible."]
  },
  "Pre-Algebra": {
    prompt: "You have a budget of $25. A notebook costs $4 and shipping is $5. Write and solve an inequality for the number of notebooks you can buy.",
    answer: "4n + 5 ≤ 25. Subtract 5: 4n ≤ 20. Divide by 4: n ≤ 5. Since n is a nonnegative whole number, the possible values are 0 through 5.",
    criteria: ["Introduce a variable and state its domain.", "Build and solve the inequality.", "Interpret the solution in context."]
  },
  "Algebra": {
    prompt: "A rectangle has area 48 and its length is two units greater than its width. Find both dimensions and explain why only one root is usable.",
    answer: "Let w be the width. w(w + 2) = 48 gives w² + 2w − 48 = 0 = (w + 8)(w − 6). The roots are −8 and 6; discard the negative length. Width 6, length 8, area 48.",
    criteria: ["Translate the context into a quadratic.", "Factor or solve accurately.", "Reject the negative root and check the area."]
  },
  "Geometry": {
    prompt: "A right triangle has vertices (0,0), (6,0), and (0,8). Find its area, perimeter, and hypotenuse, explaining your method.",
    answer: "The perpendicular legs are 6 and 8. The Pythagorean theorem gives √(36 + 64) = 10. Area = 6 × 8 / 2 = 24 square units. Perimeter = 6 + 8 + 10 = 24 units.",
    criteria: ["Recognize the perpendicular coordinate axes.", "Apply the Pythagorean theorem.", "Distinguish area from perimeter and units."]
  },
  "Trigonometry": {
    prompt: "A ramp rises 3 m over a horizontal run of 4 m. Find sin θ, cos θ and tan θ for the acute angle with the horizontal, and estimate θ.",
    answer: "The hypotenuse is 5 m. sin θ = 3/5, cos θ = 4/5, and tan θ = 3/4. θ = arctan(3/4) ≈ 36.87°. All ratios refer to the same acute angle.",
    criteria: ["Identify adjacent, opposite, and hypotenuse.", "Compute three ratios.", "Use an inverse trigonometric function for the angle."]
  },
  "Precalculus": {
    prompt: "A quantity starts at 80 and halves every 3 hours. Write an exponential model, find its value after 9 hours, and find when it reaches 5.",
    answer: "Q(t) = 80(1/2)^(t/3). After 9 hours, Q = 80/8 = 10. For Q = 5, 5/80 = 1/16 = (1/2)^4, so t/3 = 4 and t = 12 hours.",
    criteria: ["Use an exponential rather than linear model.", "Interpret the time exponent.", "Solve and check the requested threshold."]
  },
  "Calculus": {
    prompt: "A particle has position s(t) = t³ − 6t² + 9t for 0 ≤ t ≤ 4. Find its velocity, stationary times and net displacement on the interval.",
    answer: "v(t) = 3t² − 12t + 9 = 3(t − 1)(t − 3), so it is stationary at t = 1 and 3. Net displacement is s(4) − s(0) = 64 − 96 + 36 = 4. Equivalently integrate v from 0 to 4. Net displacement is not total distance.",
    criteria: ["Differentiate position.", "Find both zeros of velocity within the interval.", "Use the fundamental theorem or endpoint difference for displacement."]
  },
  "Differential Equations": {
    prompt: "A mug of water cools in a room at 20°C. Model dT/dt = −k(T − 20) with T(0) = 80, k > 0. What does the solution predict, and how would you check it?",
    answer: "Let u = T − 20. Then u′ = −ku, so u = Ce^(−kt), including the equilibrium u = 0. T(0) = 80 gives C = 60 and T = 20 + 60e^(−kt). Differentiate to get −60ke^(−kt) = −k(T − 20). It approaches 20°C from above as time grows.",
    criteria: ["Recognize the separable or linear equation and equilibrium.", "Apply the initial condition.", "Verify by differentiating and interpret the long-term limit."]
  },
  "Linear Algebra": {
    prompt: "Let A = [[2,0],[0,−1]]. Compute A(3,4), give two eigenpairs, and describe the motion x′ = Ax with x(0) = (3,4).",
    answer: "A(3,4) = (6,−4). The eigenpairs are (2,(1,0)) and (−1,(0,1)). With the specified initial data, x(t) = (3e^(2t),4e^(−t)). The horizontal mode grows and the vertical mode decays; the negative eigenvalue reverses the original vector under A but leads to exponential decay in the ODE.",
    criteria: ["Multiply the matrix and vector.", "Identify nonzero eigenvectors and eigenvalues.", "Construct and verify both solution modes."]
  },
  "Complex Analysis": {
    prompt: "Consider f(z) = 1/z. Where is it analytic? Compute its integral around the positively oriented unit circle using z = e^(it), 0 ≤ t ≤ 2π.",
    answer: "It is analytic on the complex plane excluding 0. The parameterization gives dz = i e^(it) dt; f(z) dz = i dt. Integrating from 0 to 2π gives 2πi. The nonzero integral reflects the singularity inside the circle.",
    criteria: ["Exclude z = 0 from the analytic domain.", "Parameterize with positive orientation.", "Compute the contour integral rather than applying a theorem across the pole."]
  },
  "Proofs": {
    prompt: "Prove that the sum of the first n odd positive integers equals n² for every positive integer n. Then explain why checking only n = 1, 2, 3 is insufficient.",
    answer: "Base: 1 = 1². Assume 1 + 3 + … + (2k − 1) = k² for some k ≥ 1. Add the next odd number 2k + 1 to obtain k² + 2k + 1 = (k + 1)². Induction proves the claim for every positive integer. A finite list of examples alone cannot establish a universal statement.",
    criteria: ["State the domain and base case.", "Use the induction hypothesis in a valid induction step.", "Explain the difference between examples and proof."]
  },
  "Set Theory": {
    prompt: "For A = {1,2,3} and B = {2,3,4}, list A ∩ B, A ∪ B and A − B. Is the map f: A → B with f(x) = x + 1 a bijection?",
    answer: "A ∩ B = {2,3}; A ∪ B = {1,2,3,4}; A − B = {1}. The map sends 1→2, 2→3, 3→4: each output is used exactly once, so it is injective and surjective.",
    criteria: ["Compute the three distinct set operations.", "Check that outputs belong to B.", "Check both injectivity and surjectivity."]
  },
  "Number Theory": {
    prompt: "Find gcd(84,30) and lcm(84,30). Then find the least nonnegative remainder when 84 + 30 is divided by 6.",
    answer: "84 = 2 × 30 + 24; 30 = 1 × 24 + 6; 24 = 4 × 6, so gcd = 6. lcm = 84 × 30 / 6 = 420. Both numbers are divisible by 6, so their sum is congruent to 0 mod 6.",
    criteria: ["Use the Euclidean algorithm correctly.", "Relate gcd to lcm.", "Use divisibility or modular arithmetic for the remainder."]
  },
  "Graph Theory": {
    prompt: "An undirected graph has vertices A,B,C,D and edges AB, BC, CD, DA. Find each degree, decide whether it is connected and whether it is a tree.",
    answer: "Each vertex has degree 2; the degree sum is 8, twice the four edges. Every vertex is reachable from any other, so the graph is connected. A→B→C→D→A is a cycle, so it is not a tree.",
    criteria: ["Count incident edges and use the degree-sum check.", "Explain connectedness.", "Identify the cycle and tree condition."]
  },
  "Probability": {
    prompt: "Two independent fair six-sided dice are rolled. What is the probability that their sum is 7? Given that the sum is 7, what is the probability the first die is 1?",
    answer: "There are 36 equally likely ordered pairs. Six have sum 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1). P(sum 7) = 6/36 = 1/6. Given sum 7, one of the six pairs has first die 1, so the conditional probability is 1/6.",
    criteria: ["Use an ordered sample space.", "Count all favorable outcomes.", "Restrict the denominator to the conditioning event."]
  },
  "Statistics": {
    prompt: "For observations 2, 2, 4, 8, find the mean and median. If 8 is replaced by 28, recompute both and explain the difference.",
    answer: "Original mean = 16/4 = 4, median = (2 + 4)/2 = 3. New mean = 36/4 = 9, median remains 3. The mean uses all magnitudes and changes markedly; the median depends on the middle positions and is resistant to this high value.",
    criteria: ["Compute both center measures.", "Recompute for the changed observation.", "Explain sensitivity to an extreme value."]
  },
  "Real Analysis": {
    prompt: "Show that aₙ = 1/n converges to 0 using the definition of convergence. Explain why a large finite list of small terms is not a proof.",
    answer: "Let ε > 0. Choose an integer N > 1/ε, possible by the Archimedean property. For every n ≥ N, |1/n − 0| = 1/n ≤ 1/N < ε. Thus the sequence converges to zero. Finite checks cannot guarantee all sufficiently late terms.",
    criteria: ["Start with arbitrary ε > 0.", "Choose N depending only on ε.", "Prove the bound for every n ≥ N."]
  },
  "Topology": {
    prompt: "In the usual topology on the real line, is (0,1) open? Is [0,1] closed? Are the two sets equal to their own interiors?",
    answer: "(0,1) is open: each x in it has a sufficiently small interval inside it. [0,1] is closed because its complement is the union of the two open rays (−∞,0) and (1,∞). The interior of either set is (0,1); only the first equals its interior.",
    criteria: ["Use a local open-neighborhood argument.", "Use the complement criterion for closed sets.", "Distinguish the endpoints from interior points."]
  },
  "Abstract Algebra": {
    prompt: "Work in integers modulo 6 under addition. Find the identity and inverse of 4. Does the same set form a group under multiplication modulo 6? Justify.",
    answer: "The additive identity is 0, and 4 + 2 ≡ 0 (mod 6), so the inverse of 4 is 2. Under multiplication the identity is 1, but 0 has no inverse, and even 2 has no multiplicative inverse modulo 6. Thus the full set is not a group under multiplication.",
    criteria: ["Identify the additive identity and inverse.", "Recognize the distinct multiplicative identity.", "Use a failed inverse axiom as the counterexample."]
  },
  "Physics Foundations": {
    prompt: "A walker travels 300 m east, then 400 m north in 100 s. Find distance, displacement magnitude, average speed and average velocity magnitude.",
    answer: "Distance = 700 m. Displacement magnitude = √(300² + 400²) = 500 m in a northeast direction. Average speed = 7 m/s; average velocity magnitude = 5 m/s, with direction that of the displacement.",
    criteria: ["Distinguish path length from vector displacement.", "Use perpendicular components.", "Distinguish speed and velocity with units."]
  },
  "Mechanics": {
    prompt: "A 2 kg frictionless cart starts from rest. A constant net force of 6 N acts for 4 s. Find acceleration, final speed, distance, and final kinetic energy.",
    answer: "a = F/m = 3 m/s². v = at = 12 m/s. s = at²/2 = 24 m. K = mv²/2 = 144 J, consistent with work Fs = 6 × 24 = 144 J.",
    criteria: ["Apply Newton's second law.", "Use constant-acceleration kinematics.", "Cross-check kinetic energy with net work."]
  },
  "Waves": {
    prompt: "A wave travels 12 m in 4 s and has frequency 2 Hz. Find speed, wavelength and period. Explain what changes if frequency doubles while speed remains fixed.",
    answer: "v = 12/4 = 3 m/s. λ = v/f = 3/2 = 1.5 m. T = 1/f = 0.5 s. At fixed speed, doubling frequency halves both wavelength and period.",
    criteria: ["Calculate speed from distance and time.", "Relate wavelength, speed and frequency.", "Apply the correct reciprocal relationships."]
  },
  "Electricity and Magnetism": {
    prompt: "An ideal 12 V source is connected to 2 Ω and 4 Ω resistors in series. Calculate the current and voltage drop across each resistor.",
    answer: "The series resistance is 6 Ω. I = V/R = 2 A. The drops are 2 A × 2 Ω = 4 V and 2 A × 4 Ω = 8 V. Their sum is 12 V, as required by Kirchhoff's voltage law.",
    criteria: ["Add series resistances.", "Apply Ohm's law to the whole circuit.", "Check that voltage drops sum to the supply voltage."]
  },
  "Thermodynamics": {
    prompt: "An ideal gas in a rigid container has pressure 100 kPa at 300 K. Find the pressure at 450 K with no gas entering or leaving.",
    answer: "PV = nRT. With volume and amount fixed, P/T is constant, so P₂ = 100 × 450/300 = 150 kPa. Temperatures must be absolute (kelvin), not Celsius.",
    criteria: ["Recognize which variables are fixed.", "Use the proportionality P ∝ T.", "Use kelvin and give pressure with appropriate units."]
  },
  "Modern Physics": {
    prompt: "Two photons have frequencies f and 3f. Compare their energies and their wavelengths in vacuum. Explain what is quantized.",
    answer: "E = hf, so the second photon carries three times the energy. λ = c/f, so the second has one third the wavelength. Electromagnetic radiation exchanges energy in photons of energy hf, rather than arbitrary fractions of a photon at fixed frequency.",
    criteria: ["Use the photon energy relation.", "Use the vacuum wave relation.", "Distinguish quantized energy exchange from continuous wavelength values."]
  }
};
