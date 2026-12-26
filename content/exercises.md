<!-- One line per exercise of the book: number | level | numbers it leans on | the task in other words | a first step.
     A chapter line says on which page they start, and which ones to try first (the same as on the keep card of the gate).
     Level 1 is short, 2 a proper walk, 3 a climb (an estimate, not Rudin's). The exact wording is in the book: read it there before you start. -->
# 1 | page 21 | start with 1 2 4 5 8
1 | 1 | 1.1 1.12 | Let _r_ be a fraction that is not 0, and let _x_ be a real number that is not a fraction. Prove that _r_ + _x_ and _rx_ are not fractions. | Suppose that the sum is a fraction. Then solve for _x_.
2 | 1 | 1.1 | Prove that no fraction has the square 12. | 12 = 4 · 3. Look at how often 3 divides each side.
3 | 1 | 1.14 1.15 | Derive the four rules for multiplication from the axioms. | Copy the proof for addition, and replace + by ×.
4 | 1 | 1.7 | A nonempty set has a lower bound and an upper bound. Prove that the lower bound is at most the upper bound. | Take one element of the set, and compare it with both bounds.
5 | 1 | 1.8 1.11 | Let _A_ be a nonempty set with a lower bound, and let −_A_ be the set of all −_x_ with _x_ in _A_. Prove that inf _A_ = −sup(−_A_). | If _x_ ≥ _a_ for all _x_, what do you know about −_x_?
6 | 3 | 1.21 | Define _b_^x^ for each real _x_. Start with fractions. Then prove that the rule for the sum of two exponents stays correct. | First prove that _b_^m/n^ does not depend on how you write the fraction.
7 | 3 | 1.21 1.10 | Prove that _b_^x^ = _y_ has exactly one solution _x_. This solution is the logarithm. | Follow the steps in the book. The set of all _w_ with _b_^w^ < _y_ has a sup.
8 | 1 | 1.17 1.18 | Prove that no order makes the complex numbers an ordered field. | −1 is a square.
9 | 2 | 1.5 1.10 | Order the points of the plane in the same way as the words in a dictionary. Is this an order? Does it have the least-upper-bound property? | Take a full vertical line as your set.
10 | 2 | 1.29 1.33 | Find a formula for the square root of a complex number. | Calculate the square of the number in the book, and compare.
11 | 1 | 1.33 | Write a complex number as a size times a number of size 1. When is there only one way to do this? | Which values are possible for the size?
12 | 1 | 1.33 | Prove the triangle inequality for a sum of _n_ complex numbers. | Use it for two numbers. Then use induction.
13 | 1 | 1.33 | Prove that the difference of two sizes is at most the size of the difference. | Write _x_ = (_x_ − _y_) + _y_.
14 | 1 | 1.31 1.33 | Let |_z_| = 1. Calculate |1 + _z_|² + |1 − _z_|². | |_w_|² is _w_ multiplied by its conjugate.
15 | 2 | 1.35 | For which numbers is the Schwarz inequality an equality? | Follow the proof, and look for the step that removes a term.
16 | 2 | 1.36 1.37 | Two points and a distance _r_ are given. How many points have the distance _r_ from both? The answer depends on _r_ and on the dimension. | First draw the plane. Then think of a circle in space.
17 | 1 | 1.37 | Prove: in a parallelogram, the sum of the squares of the diagonals is equal to the sum of the squares of the four sides. | Calculate |_x_ + _y_|² and |_x_ − _y_|².
18 | 1 | 1.36 | For a given vector, find a vector that is not 0 and is perpendicular to it. Why is this not always possible in dimension 1? | Exchange two coordinates, and change the sign of one of them.
19 | 2 | 1.37 | Prove that all points with 2 times the distance from _a_ as from _b_ make a sphere. Find its centre and its radius. | Square both sides, and complete the square.
20 | 3 | 1.19 | In the construction of the real numbers, let a cut have a largest element. Which axioms stay true, and which axiom becomes false? | Look for the negative of a cut.
# 2 | page 43 | start with 5 8 12 14 16
1 | 1 | 2.1 | Prove that the empty set is a subset of every set. | What must be true if this statement is false?
2 | 2 | 2.12 | Prove that the set of all solutions of polynomial equations with whole coefficients is countable. | Give each equation a height. For each height there are only finitely many equations.
3 | 1 | 2.14 2.43 | Prove that some real numbers do not solve any such equation. | One set is countable, and the other is not.
4 | 1 | 2.12 2.43 | Is the set of all real numbers that are not fractions countable? | Suppose that it is. Then look at the set of all real numbers.
5 | 1 | 2.18 | Find a bounded set with exactly three limit points. | First find a set with one limit point. Then use three such sets.
6 | 2 | 2.18 2.26 2.27 | Prove that the set of limit points of _E_ is closed. Do _E_ and its closure have the same limit points? | Take a limit point of the set of limit points, and use two neighbourhoods.
7 | 2 | 2.26 2.27 | The closure of a finite union is the union of the closures. Prove this. For infinitely many sets, only one inclusion is always true. | For the second part, try the sets {1/_n_}.
8 | 1 | 2.18 | Is each point of an open set in the plane a limit point of the set? Answer the same question for closed sets. | A set with one point is closed.
9 | 2 | 2.18 2.22 | Prove that the interior of _E_ is open, and that it contains each open subset of _E_. Compare it with the closure. | If a point is not in the interior, each neighbourhood contains a point outside _E_.
10 | 2 | 2.15 2.18 2.31 | The distance between any two different points is 1. Which sets are open, which are closed, and which are compact? | Take a neighbourhood with the radius 1/2.
11 | 1 | 2.15 | The book gives five formulas. Which of them are metrics? | Test the triangle inequality with three points.
12 | 1 | 2.31 | Prove that the set of 0, 1, 1/2, 1/3, … is compact. Use only open covers. | Which open set covers 0, and how many points does it not cover?
13 | 2 | 2.18 2.41 | Find a compact set of real numbers whose limit points make a countable set. | Put a small copy of the set from Exercise 12 near each 1/_n_.
14 | 1 | 2.32 | Find an open cover of (0, 1) that has no finite subcover. | Use intervals whose ends come closer and closer to the ends of (0, 1).
15 | 2 | 2.36 | Theorem 2.36 needs compact sets. Show that it becomes false for sets that are only closed, and for sets that are only bounded. | For “closed”, use [_n_, ∞). For “bounded”, use (0, 1/_n_).
16 | 2 | 2.23 2.41 | Take all fractions _p_ with 2 < _p_² < 3 as a set in the metric space of all fractions. Prove that it is closed and bounded, but not compact. | Look at fractions that come closer and closer to √2.
17 | 2 | 2.14 2.43 2.44 | Take all numbers in [0, 1] whose decimal digits are only 4 and 7. Is this set countable, dense, compact, perfect? | Compare it with the Cantor set.
18 | 3 | 2.43 2.44 | Is there a nonempty perfect set of real numbers that contains no fraction? | Build a set as you build the Cantor set, and remove one fraction in each step.
19 | 2 | 2.45 | Prove that disjoint closed sets are separated. Prove also that a connected metric space with at least two points is uncountable. | For the last part, use the distance from one point.
20 | 2 | 2.45 | Are the closure and the interior of a connected set always connected? | Take two discs that touch at one point.
21 | 2 | 2.45 2.47 | Prove that convex sets are connected. | Use the straight line from a point of one part to a point of the other part.
22 | 1 | 2.18 | Prove that ℝ^k^ has a countable dense subset. | Take the points whose coordinates are all fractions.
23 | 2 | 2.18 | Prove that each metric space with a countable dense subset has a countable base. | Use neighbourhoods of the dense points, with fractions as radii.
24 | 2 | 2.18 2.37 | In a metric space, each infinite subset has a limit point. Prove that the space has a countable dense subset. | Choose points with distances of at least _δ_. Why does this stop?
25 | 2 | 2.31 | Prove that each compact metric space has a countable base. | For each _n_, cover it with neighbourhoods of radius 1/_n_.
26 | 3 | 2.37 2.40 | In a metric space, each infinite subset has a limit point. Prove that the space is compact. | By 23 and 24, each open cover has a countable subcover. Then suppose that no finite one exists.
27 | 3 | 2.18 2.43 | Let _E_ be an uncountable set in ℝ^k^. Take all points for which each neighbourhood contains uncountably many points of _E_. Prove that these points make a perfect set, and that at most countably many points of _E_ are not in it. | Use a countable base. Remove each base set that contains only countably many points of _E_.
28 | 2 | 2.18 2.43 | Prove that each closed set in ℝ^k^ is the union of a perfect set (possibly empty) and an at most countable set. | Use 27.
29 | 2 | 2.18 | Prove that each open set of real numbers is the union of at most countably many disjoint segments. | For each point, take the largest segment that contains the point and is in the set.
30 | 3 | 2.43 | ℝ^k^ is the union of countably many closed sets. Prove that at least one of them has a nonempty interior. | Use nested closed balls. In each step, avoid one more set.
# 3 | page 78 | start with 2 3 6 9 16
1 | 1 | 3.1 | Prove: if a sequence _s_~n~ converges, then |_s_~n~| converges. Is the converse true? | Use Exercise 13 of Chapter 1.
2 | 1 | 3.3 | Calculate the limit of √(_n_² + _n_) − _n_. | Multiply by √(_n_² + _n_) + _n_, and divide by it.
3 | 2 | 3.14 | Let _s_~1~ = √2 and _s_~n+1~ = √(2 + √_s_~n~). Prove that the sequence converges. | Prove that it increases and that each term is less than 2.
4 | 1 | 3.16 | A sequence has one rule for even _n_ and one rule for odd _n_. Find its upper limit and its lower limit. | Write the first eight terms.
5 | 2 | 3.16 3.17 | Prove that the upper limit of a sum is at most the sum of the upper limits, if the last sum is not ∞ − ∞. | Choose a subsequence that converges to the left side.
6 | 1 | 3.22 3.25 3.33 | Four series are given. Which of them converge? | Compare the size of the terms with 1/_n_^p^.
7 | 2 | 3.25 3.28 | Let _a_~n~ ≥ 0. Prove: if Σ_a_~n~ converges, then Σ√_a_~n~/_n_ converges. | 2_xy_ ≤ _x_² + _y_².
8 | 2 | 3.41 3.42 | Σ_a_~n~ converges, and _b_~n~ is monotonic and bounded. Prove that Σ_a_~n~_b_~n~ converges. | First subtract the limit of _b_~n~.
9 | 1 | 3.39 | Find the radius of convergence of four power series. | Use the root test or the ratio test.
10 | 1 | 3.39 | The coefficients of a power series are whole numbers, and infinitely many of them are not 0. Prove that the radius of convergence is at most 1. | Look at the terms for |_z_| ≥ 1.
11 | 3 | 3.22 3.24 | Let _a_~n~ > 0, and let Σ_a_~n~ diverge. The book makes new series from it. Which of them diverge? | Use the Cauchy criterion on blocks of terms.
12 | 3 | 3.22 3.24 | Let _a_~n~ > 0, and let Σ_a_~n~ converge. Examine two series that you get if you divide _a_~n~ by the remainders. | The book gives the first estimate. Use its sum over a block of terms.
13 | 2 | 3.48 3.50 | Prove that the Cauchy product of two absolutely convergent series converges absolutely. | Find a bound for the partial sums: the product of two numbers.
14 | 2 | 3.1 3.20 | Look at the means of the first terms of a sequence. Prove: if the sequence converges, the means converge to the same limit. The converse is false. | Divide the mean into a part with the first terms and a part with the later terms.
15 | 2 | 3.21 | Prove the theorems about series for series of vectors in ℝ^k^. | Examine each proof. Which proofs use an order?
16 | 2 | 3.14 3.20 | To calculate √_α_, replace _x_ by the mean of _x_ and _α_/_x_ again and again. Prove that this converges, and find how fast. | Calculate the new error from the old error.
17 | 2 | 3.14 | A different method for √_α_ gives values above and below √_α_ in turn. Compare its speed with Exercise 16. | Look at each second term.
18 | 2 | 3.14 | Do Exercise 16 for the _p_-th root. | Use the same steps with one more power.
19 | 2 | 2.44 3.21 | Prove that the sums of _a_~n~/3^n^, where each _a_~n~ is 0 or 2, make exactly the Cantor set. | Each digit tells you which of the two pieces to take.
20 | 1 | 3.5 3.8 | A Cauchy sequence has a subsequence that converges. Prove that the full sequence converges to the same point. | Use the triangle inequality with a term of the subsequence.
21 | 2 | 3.10 | In a complete metric space, take nested closed nonempty bounded sets whose diameters converge to 0. Prove that they have exactly one common point. | Choose one point in each set.
22 | 3 | 2.18 3.10 | Prove Baire’s theorem: in a nonempty complete metric space, countably many dense open sets have a common point. | Use nested small closed neighbourhoods and Exercise 21.
23 | 1 | 3.8 | Two Cauchy sequences are given. Prove that the distances between their _n_-th terms converge. | Use the triangle inequality two times.
24 | 3 | 3.8 3.12 | Construct a complete metric space from any metric space. Use its Cauchy sequences as the new points. | First define when two Cauchy sequences are the same point.
25 | 1 | 3.8 3.12 | Which space do you get if you use Exercise 24 for the fractions? | You know this space from Chapter 1.
# 4 | page 98 | start with 1 3 14 16 18
1 | 1 | 4.5 | For each _x_, _f_(_x_ + _h_) − _f_(_x_ − _h_) converges to 0 as _h_ → 0. Is _f_ continuous? | Take a constant function, and change its value at one point.
2 | 2 | 4.8 2.27 | Prove: for continuous _f_, the image of the closure of _E_ is in the closure of the image of _E_. Show that the two sets can be different. | For the example, use a closed set that is not bounded.
3 | 1 | 4.8 | Prove that the zeros of a continuous function make a closed set. | A set with one point is closed.
4 | 1 | 4.4 4.8 | Two continuous functions are equal on a dense set. Prove that they are equal at every point. | Look at the set where the two functions are equal.
5 | 3 | 2.18 4.5 | _f_ is continuous on a closed set of real numbers. Prove that there is a continuous function on ℝ that is equal to _f_ on this set. | Use straight lines in the gaps. Exercise 29 of Chapter 2 describes the gaps.
6 | 2 | 4.14 | _f_ is defined on a compact set. Prove that _f_ is continuous if and only if its graph is compact. | For one direction, use a sequence of points on the graph.
7 | 2 | 4.5 | Two functions in the plane are continuous on each straight line. Prove that _f_ is not continuous at (0, 0), and that _g_ is not bounded near (0, 0). | Use a curve that is not a straight line.
8 | 1 | 4.18 | _f_ is uniformly continuous on a bounded set of real numbers. Prove that _f_ is bounded. | Divide the set into finitely many short pieces.
9 | 1 | 4.18 | Write the definition of “uniformly continuous” with the diameters of sets. | Prove both directions.
10 | 2 | 2.37 4.19 | Prove in a different way that a continuous function on a compact set is uniformly continuous. | Suppose that it is not. Then take pairs of points whose distances converge to 0.
11 | 1 | 3.8 4.18 | Prove that a uniformly continuous function sends each Cauchy sequence to a Cauchy sequence. | Choose _δ_ for _ε_. Then choose _N_ for _δ_.
12 | 1 | 4.18 | What can you say about a uniformly continuous function of a uniformly continuous function? Write an exact statement, and prove it. | Start with _ε_ for the second function. Its _δ_ is the _ε_ of the first function.
13 | 3 | 4.18 | _f_ is a uniformly continuous real function on a dense subset. Prove that there is a continuous function on the full space that is equal to _f_ on this subset. | Use Exercise 11: the values on a Cauchy sequence converge.
14 | 1 | 4.23 | _f_ is a continuous function from [0, 1] to [0, 1]. Prove that _f_(_x_) = _x_ for at least one _x_. | Look at _f_(_x_) − _x_ at both ends.
15 | 2 | 4.23 | _f_ is a continuous function from ℝ to ℝ, and the image of each open set is open. Prove that _f_ is monotonic. | Suppose that _f_ has a maximum on a segment.
16 | 1 | 4.26 | [_x_] is the largest whole number ≤ _x_. Where are [_x_] and _x_ − [_x_] not continuous? | Draw both graphs.
17 | 3 | 4.26 | Prove that the set of points where a function on a segment has a simple discontinuity is at most countable. | For each such point, choose three fractions.
18 | 2 | 4.26 | _f_ is 1/_n_ at each reduced fraction _m_/_n_, and 0 at all other real numbers. Prove that _f_ is continuous at exactly the numbers that are not fractions. | How many fractions with a small bottom number are near the point?
19 | 2 | 4.23 | _f_ has the intermediate value property. For each fraction _r_, the set of all _x_ with _f_(_x_) = _r_ is closed. Prove that _f_ is continuous. | Suppose that _f_ is not continuous. Then use a fraction between the values.
20 | 1 | 4.5 4.18 | Take the distance from _x_ to a nonempty set _E_. Prove that it is 0 exactly on the closure of _E_, and that it is uniformly continuous. | Use the triangle inequality in both directions.
21 | 2 | 4.16 | _K_ is compact, _F_ is closed, and they have no common point. Prove that the distances between their points have a positive lower bound. | Use Exercise 20 on _K_.
22 | 2 | 4.5 | Two disjoint nonempty closed sets are given. Find a continuous function that is 0 exactly on the first set and 1 exactly on the second set. | Divide one distance by the sum of both distances.
23 | 2 | 4.5 | Prove that each convex function is continuous. Prove that an increasing convex function of a convex function is convex. | Compare the slopes between three points.
24 | 3 | 4.5 | _f_ is continuous, and at each midpoint its value is at most the mean of the values at the two ends. Prove that _f_ is convex. | Divide the interval into halves again and again.
25 | 2 | 2.36 4.16 | _K_ is compact and _C_ is closed in ℝ^k^. Prove that the set of all sums is closed. Show that this can be false for two closed sets. | Use Exercise 21. For the example, use the whole numbers and the multiples of a number that is not a fraction.
26 | 2 | 4.17 | _h_ is _g_ of _f_, _g_ is continuous and one-to-one, and the middle space is compact. If _h_ is continuous, prove that _f_ is continuous. | _f_ is the inverse of _g_ after _h_.
# 5 | page 114 | start with 1 2 4 6 12
1 | 1 | 5.10 | |_f_(_x_) − _f_(_y_)| ≤ (_x_ − _y_)² for all _x_ and _y_. Prove that _f_ is constant. | What is the derivative of _f_?
2 | 1 | 5.3 5.11 | _f_′(_x_) > 0 on a segment. Prove that _f_ is strictly increasing, and that the derivative of its inverse function is 1/_f_′(_x_). | Write the difference quotient of the inverse function.
3 | 1 | 5.10 | _g_ has a bounded derivative. Prove that _x_ + _εg_(_x_) is one-to-one if _ε_ is small enough. | How large can the derivative of _εg_ be?
4 | 1 | 5.10 | A sum of the coefficients of a polynomial, divided by 1, 2, 3, …, is 0. Prove that the polynomial has a zero between 0 and 1. | Find a function whose derivative is this polynomial.
5 | 1 | 5.10 | _f_′(_x_) → 0 as _x_ → +∞. Prove that _f_(_x_ + 1) − _f_(_x_) → 0. | Use the mean value theorem one time.
6 | 1 | 5.10 5.11 | _f_(0) = 0, _f_ is continuous for _x_ ≥ 0, and _f_′ is monotonically increasing. Prove that _f_(_x_)/_x_ is monotonically increasing. | Calculate the derivative. Then use the mean value theorem for _f_.
7 | 1 | 5.1 5.13 | _f_(_x_) = _g_(_x_) = 0, and _g_′(_x_) is not 0. Prove that _f_(_t_)/_g_(_t_) → _f_′(_x_)/_g_′(_x_) as _t_ → _x_. | Divide the top and the bottom by _t_ − _x_.
8 | 2 | 4.19 5.10 | _f_′ is continuous on [_a_, _b_]. Prove that for each _ε_ > 0 one _δ_ > 0 is correct for all difference quotients. | _f_′ is uniformly continuous.
9 | 1 | 5.12 5.13 | _f_ is continuous, and _f_′(_x_) → 3 as _x_ → 0. Does _f_′(0) exist? | Use the mean value theorem.
10 | 2 | 5.13 5.18 | Prove a case of L’Hospital’s rule for complex functions. | Write the quotient as in the hint of the book.
11 | 2 | 5.13 5.14 | Prove a formula for the second derivative that uses the values at _x_ − _h_, _x_ and _x_ + _h_. | Use L’Hospital’s rule.
12 | 1 | 5.14 | Let _f_(_x_) = |_x_|³. Calculate the first and second derivative. Prove that the third derivative at 0 does not exist. | Look at both sides of 0.
13 | 2 | 5.6 | _f_(_x_) = |_x_|^a^ sin(1/|_x_|^c^) and _f_(0) = 0. For which _a_ is _f_ continuous? For which _a_ does _f_′(0) exist? For which _a_ is _f_′ bounded? | Each answer compares _a_ with a number that depends on _c_.
14 | 2 | 5.10 5.11 | _f_ is differentiable. Prove that _f_ is convex if and only if _f_′ is monotonically increasing. | Compare the slopes of two chords.
15 | 2 | 5.15 | Bounds for |_f_| and |_f_″| are given. Prove a bound for |_f_′|. | Use Taylor’s theorem with the step 2_h_. Then choose the best _h_.
16 | 1 | 5.15 | _f_″ is bounded, and _f_(_x_) → 0 as _x_ → ∞. Prove that _f_′(_x_) → 0. | Use Exercise 15 for large _x_.
17 | 2 | 5.15 | Four values of _f_ on [−1, 1] are given. Prove that the third derivative is at least 3 at some point. | Use Taylor’s theorem at 0, one time for each side.
18 | 2 | 5.15 | Prove a different formula for the error in Taylor’s theorem. | Differentiate _f_(_t_) − _f_(_β_) = (_t_ − _β_)_Q_(_t_) many times.
19 | 2 | 5.1 | Look at the slope between two points that both converge to 0. Under which conditions does it converge to _f_′(0)? | Divide the chord at 0.
20 | 2 | 5.15 5.19 | Write and prove an inequality that follows from Taylor’s theorem for vector-valued functions. | Use the dot product, as in 5.19.
21 | 3 | 5.14 | Let _E_ be a closed set of real numbers. Is there a differentiable function whose set of zeros is _E_? Can it have derivatives of all orders? | First define the function in each gap.
22 | 2 | 3.8 5.10 | When does _f_ have a fixed point? Show that |_f_′| < 1 is not enough, but that |_f_′| ≤ _A_ with _A_ < 1 is enough. | Look at the sequence _x_, _f_(_x_), _f_(_f_(_x_)), …
23 | 2 | 5.10 | (_x_³ + 1)/3 has three fixed points. For each start value, find what happens to the sequence _x_, _f_(_x_), _f_(_f_(_x_)), … | Draw the graph and the line _y_ = _x_.
24 | 2 | 5.10 | Chapter 3 gives two methods for √_α_. Why does one method converge much faster? | Compare the derivatives at the fixed point.
25 | 3 | 5.15 | Newton’s method uses the zero of the tangent as the next value. Prove that it converges, and find how fast. | Use Taylor’s theorem to calculate the new error.
26 | 2 | 5.10 | |_f_′| ≤ _A_|_f_| on [_a_, _b_], and _f_(_a_) = 0. Prove that _f_ is 0 at every point. | First look at a short interval that starts at _a_.
27 | 2 | 5.10 | Prove that a differential equation _y_′ = _φ_(_x_, _y_) has at most one solution if _φ_ satisfies the inequality in the book. | Use Exercise 26 for the difference of two solutions.
28 | 2 | 5.19 | Write and prove the same theorem for systems of differential equations. | Replace the absolute value by the length of the vector.
29 | 2 | 5.19 | Use Exercise 28 for linear differential equations with derivatives of higher order. | Change the equation into a system.
# 6 | page 138 | start with 2 4 5 7
1 | 1 | 6.2 6.10 | _f_ is 1 at one point and 0 at all other points, and _α_ is continuous at this point. Prove that ∫_f_ d_α_ = 0. | Use a partition with a very short piece at the point.
2 | 1 | 4.5 6.12 | _f_ is continuous, _f_ ≥ 0, and its integral is 0. Prove that _f_ is 0 at every point. | If _f_ is above 0 at one point, it is above 0 on an interval.
3 | 2 | 6.2 6.15 | Three step functions _β_ have a jump at 0. They are different only at 0. Which functions _f_ can you integrate with each of them? | Look at the piece to the left of 0 and the piece to the right of 0.
4 | 1 | 6.2 | _f_ is 1 at each fraction and 0 at all other numbers. Prove that _f_ is not Riemann integrable. | Calculate the upper sum and the lower sum.
5 | 1 | 6.11 | _f_ is bounded, and _f_² is Riemann integrable. Is _f_ integrable? What is the answer if _f_³ is integrable? | For the first question, use a function with the values −1 and 1.
6 | 2 | 2.44 6.10 | _f_ is bounded, and it is continuous at every point outside the Cantor set. Prove that _f_ is Riemann integrable. | Cover the Cantor set with finitely many short segments.
7 | 2 | 6.2 6.12 | Define the integral on (0, 1] as a limit. Prove that it agrees with the usual integral if _f_ is integrable on [0, 1]. Find an _f_ for which the limit exists, but not for |_f_|. | For the example, use a step function that changes its sign.
8 | 2 | 3.28 6.2 | Define the integral from _a_ to ∞ as a limit. Prove the integral test for series. | Use pieces of the width 1.
9 | 2 | 6.22 | Prove integration by parts for these integrals. Use an example in which one integral converges absolutely and the other does not. | Compare cos _x_/(1 + _x_) with sin _x_/(1 + _x_)².
10 | 2 | 6.12 6.13 | Prove Hölder’s inequality. It is the Schwarz inequality with two other powers. | First prove _uv_ ≤ _u_^p^/_p_ + _v_^q^/_q_.
11 | 1 | 1.35 6.13 | Take the square root of ∫|_f_ − _g_|² d_α_ as the distance from _f_ to _g_. Prove the triangle inequality. | Use the Schwarz inequality, as in 1.37.
12 | 2 | 6.2 6.10 | Use the distance of Exercise 11. Prove that for each integrable _f_ there is a continuous function as close to _f_ as you want. | Connect the values at the points of a partition with straight lines.
13 | 3 | 6.22 | Look at the integral of sin(_t_²) from _x_ to _x_ + 1. Find a bound, and find its behaviour for large _x_. | Put _t_² = _u_, and integrate by parts.
14 | 3 | 6.22 | Do the same for sin(_e_^t^). | Put _e_^t^ = _u_.
15 | 2 | 6.22 | The integral of _f_² is 1, and _f_ is 0 at both ends. Prove a lower bound for the product of two integrals with _f_′ and _xf_. | Integrate by parts. Then use the Schwarz inequality.
16 | 3 | 6.17 6.22 | Write the function _ζ_(_s_) = Σ1/_n_^s^ as an integral. | Divide the integral at the whole numbers.
17 | 2 | 6.17 6.22 | _α_ is monotonic, and _g_ is continuous with _g_ = _G_′. Prove a formula for integration by parts. | Choose the points in the pieces with the mean value theorem.
18 | 2 | 6.26 6.27 | Three curves have the same circle as their image. Prove that their lengths are 2_π_, 4_π_ and not finite. | How does the angle change with _t_?
19 | 1 | 6.26 | You change the parameter of a curve with a continuous one-to-one function. Prove that the length is the same. | Each partition of one interval gives a partition of the other.
# 7 | page 165 | start with 1 2 4 9
1 | 1 | 7.7 | Prove that a uniformly convergent sequence of bounded functions is uniformly bounded. | Use one function with a large _n_ and the finitely many functions before it.
2 | 1 | 7.7 | Prove: the sum of two uniformly convergent sequences converges uniformly. If the functions are bounded, the product also converges uniformly. | Add and subtract a mixed term.
3 | 1 | 7.7 | Find two uniformly convergent sequences whose product does not converge uniformly. | One function must not be bounded.
4 | 2 | 7.7 7.10 | Examine Σ1/(1 + _n_²_x_). Where does it converge? Where does it converge uniformly? Is the sum bounded? | Look near 0, and look at the points −1/_n_².
5 | 2 | 7.7 7.10 | A sequence of functions has a hump that moves to the left. Prove that the series converges absolutely at every point, but not uniformly. | How high is the hump?
6 | 2 | 3.43 7.10 | Prove that a series with changing signs converges uniformly on each bounded interval, but does not converge absolutely at any point. | Write it as the sum of two series.
7 | 1 | 7.7 7.17 | Let _f_~n~(_x_) = _x_/(1 + _nx_²). Prove that _f_~n~ converges uniformly to a function _f_. Prove also that _f_~n~′(0) does not converge to _f_′(0). | Find the maximum of _f_~n~.
8 | 2 | 7.10 7.12 | A sequence of different points is given. Find a function that is continuous at every point except these points. | Use one jump _c_~n~ for each point, and let Σ|_c_~n~| converge.
9 | 1 | 7.7 7.12 | Continuous functions _f_~n~ converge uniformly to _f_, and _x_~n~ → _x_. Prove that _f_~n~(_x_~n~) → _f_(_x_). Is the converse true? | Use the triangle inequality with _f_(_x_~n~).
10 | 2 | 6.10 7.10 7.16 | (_x_) is the part of _x_ after the whole number. Let _f_(_x_) = Σ(_nx_)/_n_². Find the points where _f_ is not continuous, and prove that _f_ is Riemann integrable on each bounded interval. | At which points is each term not continuous?
11 | 2 | 3.42 7.8 | Prove a test for uniform convergence of Σ_f_~n~_g_~n~ that is similar to 3.42. | Use the same summation by parts for all _x_ at the same time.
12 | 2 | 6.12 7.16 | |_f_~n~| ≤ _g_, and the integral of _g_ from 0 to ∞ is finite. If _f_~n~ → _f_ uniformly on each [_t_, _T_], prove that the integrals of _f_~n~ converge to the integral of _f_. | Remove a part near 0 and a part for large _x_. There the integral of _g_ is small.
13 | 3 | 7.23 | Prove Helly’s theorem: each sequence of monotonically increasing functions with values in [0, 1] has a subsequence that converges at every point. | First choose a subsequence that converges at all fractions.
14 | 3 | 7.10 7.12 | Find a continuous curve that goes through every point of a square. | Read the digits of _t_ in base 3.
15 | 1 | 7.22 | _f_ is continuous on ℝ, and the functions _f_(_nt_) are equicontinuous on [0, 1]. What do you know about _f_? | Compare _f_(0) with _f_(_x_).
16 | 2 | 7.22 | Equicontinuous functions on a compact set converge at each point. Prove that they converge uniformly. | Use a finite cover.
17 | 2 | 7.7 7.22 | Define uniform convergence and equicontinuity for functions into any metric space. Which theorems of the chapter stay true? | Which proofs use only the distance?
18 | 1 | 7.25 | The functions _f_~n~ are uniformly bounded and integrable. Let _F_~n~(_x_) be the integral of _f_~n~ from _a_ to _x_. Prove that a subsequence of _F_~n~ converges uniformly. | The functions _F_~n~ are equicontinuous.
19 | 2 | 7.14 7.25 | Which sets of continuous functions on a compact set are compact? | One direction uses 7.25.
20 | 2 | 7.26 | _f_ is continuous on [0, 1], and the integral of _f_(_x_)_x_^n^ is 0 for each _n_ ≥ 0. Prove that _f_ is 0 at every point. | Then the integral of _f_ multiplied by any polynomial is 0.
21 | 2 | 7.33 | Show that Theorem 7.33 needs an algebra that contains the conjugates. Use an example on the circle. | Integrate each function of the algebra multiplied by _e_^iθ^.
22 | 1 | 6.11 7.26 | _f_ is Riemann integrable with respect to _α_. Prove that there are polynomials _P_~n~ for which ∫|_f_ − _P_~n~|² d_α_ → 0. | First use a continuous function near _f_.
23 | 2 | 7.26 | A formula gives a sequence of polynomials. Prove that they converge uniformly to |_x_| on [−1, 1]. | Use the identity in the book. It shows that the polynomials increase and stay at most |_x_|.
24 | 3 | 7.14 7.15 | Prove that each metric space is isometric to a subset of a complete metric space of functions. | For each point, use its distances to all other points as a function.
25 | 3 | 5.10 7.25 | _φ_ is continuous and bounded. Prove that the differential equation _y_′ = _φ_(_x_, _y_) with a given start value has a solution. | Use functions with short straight pieces, and use 7.25.
26 | 2 | 7.25 | Prove the same theorem for systems of differential equations. | Use vectors instead of numbers.
# 8 | page 196 | start with 4 5 6 13
1 | 2 | 5.15 8.1 | _f_(_x_) = _e_^−1/x²^ for _x_ ≠ 0, and _f_(0) = 0. Prove that all derivatives of _f_ at 0 are 0. | For _x_ ≠ 0, each derivative is _f_ multiplied by a polynomial in 1/_x_.
2 | 1 | 8.3 | A table of numbers is given. If you add the rows first, the sum is −2. If you add the columns first, the sum is 0. Prove this. | Add one row. Then add one column.
3 | 1 | 8.3 | Prove: if all numbers _a_~ij~ are ≥ 0, the two orders of summation give the same result, also if the sum is +∞. | Compare both sums with finite sums.
4 | 1 | 8.6 | Calculate four limits with _e_^x^ and the logarithm. | The first two are derivatives at 0.
5 | 2 | 8.6 8.7 | Calculate four more limits. | Use L’Hospital’s rule or the first terms of a power series.
6 | 2 | 8.6 | _f_(_x_)_f_(_y_) = _f_(_x_ + _y_) for all real _x_ and _y_, and _f_ is continuous and not 0. Prove that _f_(_x_) = _e_^cx^. | First use whole numbers. Then use fractions.
7 | 1 | 8.7 | Prove that 2/_π_ < sin _x_/_x_ < 1 for 0 < _x_ < _π_/2. | Does the quotient increase or decrease?
8 | 1 | 8.7 | Prove that |sin _nx_| ≤ _n_|sin _x_| for each whole _n_ ≥ 0. | Use induction.
9 | 2 | 3.28 8.6 | Prove that 1 + 1/2 + … + 1/_N_ − log _N_ converges. The limit is Euler’s constant. | Compare with the area below 1/_x_.
10 | 3 | 3.28 | Prove that the sum of 1/_p_ over all prime numbers diverges. | Multiply the numbers 1/(1 − 1/_p_) for all primes up to _N_.
11 | 2 | 6.12 8.6 | _f_ is integrable on each [0, _A_], and _f_(_x_) → 1 as _x_ → ∞. Prove that _t_∫_e_^−tx^_f_(_x_) d_x_ → 1 as _t_ → 0, _t_ > 0. | Divide the integral at a point after which _f_ is close to 1.
12 | 2 | 8.13 8.16 | Find the Fourier series of a step function. Then use it to calculate sums and an integral. | Calculate the coefficients. Then use 8.14 and Parseval’s theorem.
13 | 1 | 8.16 | Let _f_(_x_) = _x_ for 0 ≤ _x_ < 2_π_. Use Parseval’s theorem to prove 1 + 1/4 + 1/9 + … = _π_²/6. | Integrate by parts one time.
14 | 2 | 8.14 8.16 | Let _f_(_x_) = (_π_ − |_x_|)² on [−_π_, _π_]. Find its Fourier series, and calculate Σ1/_n_² and Σ1/_n_⁴. | Put _x_ = 0. Then use Parseval’s theorem.
15 | 3 | 8.13 8.15 | Prove Fejér’s theorem: if _f_ is continuous with the period 2_π_, the means of the partial sums of its Fourier series converge uniformly to _f_. | First prove the three properties of the kernel.
16 | 2 | 8.14 | At a point _x_ the function has a limit from the left and a limit from the right. Prove that the means of the partial sums converge to the mean of these two limits. | Use Exercise 15, and look at each side separately.
17 | 3 | 6.22 8.14 | _f_ is bounded and monotonic. Prove that its Fourier series converges at each point to the mean of the limits from the left and from the right. | The size of the coefficients is at most a constant divided by _n_.
18 | 2 | 8.7 | Two formulas with sin and tan are given. Are they above 0, below 0, or both, for 0 < _x_ < _π_/2? | Look at the power series near 0, and look at _x_ near _π_/2.
19 | 3 | 8.15 | _f_ is continuous with the period 2_π_, and _α_/_π_ is not a fraction. Prove that the means of _f_(_x_ + _nα_) converge to the mean value of _f_. | First prove it for _f_(_x_) = _e_^ikx^.
20 | 2 | 8.22 | Compare log _x_ with two functions made of straight lines. Prove a simple form of Stirling’s formula. | Compare the three areas.
21 | 3 | 8.13 | Look at the integral of |_D_~n~| for the kernel _D_~n~. Prove that it increases approximately as log _n_. | Add the areas of the humps.
22 | 2 | 8.1 | Prove Newton’s binomial series for each real exponent. | Prove that both sides solve the same differential equation.
23 | 2 | 8.7 | Define with an integral how many times a closed curve goes around 0. Prove that the result is a whole number. | Find a function _φ_ for which the curve is a constant multiplied by _e_^φ^.
24 | 2 | 8.7 | A closed curve does not meet the negative real axis or 0. Prove that its index is 0. | Move the curve to the right.
25 | 2 | 8.7 | At each _t_, the distance between two closed curves is less than the distance from the first curve to 0. Prove that the curves have the same index. | Divide one curve by the other, and use Exercise 24.
26 | 3 | 8.15 | Define the index for a closed curve that is only continuous. | Use trigonometric polynomials that are close to the curve.
27 | 3 | 8.8 | _f_ is continuous on the complex plane, and _f_(_z_)/_z_^n^ → _c_ ≠ 0 as |_z_| → ∞, with _n_ ≥ 1. Prove that _f_ has a zero. | Look at the index of the image of large and small circles.
28 | 3 | 8.7 | _g_ is a continuous function from the closed unit disc to the unit circle. Prove that _g_(_z_) = −_z_ for at least one _z_ on the circle. | Make the circle smaller, and look at the index.
29 | 3 | 8.7 | Prove Brouwer’s theorem in the plane: each continuous function from the closed disc to itself has a fixed point. | Suppose that it has none. Then use the ray from the image through the point.
30 | 1 | 8.22 | Prove that Γ(_x_ + _c_)/(_x_^c^Γ(_x_)) → 1 as _x_ → ∞. | Use Stirling’s formula two times.
31 | 2 | 8.20 8.22 | Theorem 7.26 uses an integral of (1 − _x_²)^n^. Find its exact behaviour for large _n_. | Write the integral as a beta function.
# 9 | page 239 | start with 6 8 17 27
1 | 1 | 9.1 | Prove that the span of a nonempty set of vectors is a vector space. | Add two such vectors, and multiply one of them by a number.
2 | 1 | 9.6 | Prove that the product of two linear maps is linear. Prove also that the inverse of a linear map is linear. | For the inverse, look at the image of a sum.
3 | 1 | 9.4 | _A_ is a linear map, and _A_**x** = 0 only for **x** = 0. Prove that _A_ is one-to-one. | Look at a difference of two vectors.
4 | 1 | 9.30 | Prove that the null space and the range of a linear map are vector spaces. | Check sums and multiples.
5 | 2 | 9.6 | Prove that each linear map from ℝ^n^ to ℝ is the dot product with exactly one vector. Prove that its norm is the length of this vector. | Look at the images of the basis vectors.
6 | 1 | 9.16 9.21 | Let _f_(0, 0) = 0 and _f_(_x_, _y_) = _xy_/(_x_² + _y_²) at all other points. Prove that both partial derivatives exist at every point, but that _f_ is not continuous at (0, 0). | Look at the points with _x_ = _y_.
7 | 2 | 9.21 | The partial derivatives of _f_ are bounded on an open set. Prove that _f_ is continuous. | Move in the direction of the axes, as in 9.21.
8 | 1 | 5.8 9.17 | _f_ is differentiable on an open set, and it has a local maximum at **x**. Prove that _f_′(**x**) = 0. | Look at _f_ on a straight line through **x**.
9 | 2 | 2.45 9.19 | _f_ is differentiable on a connected open set, and _f_′ is 0 at each point. Prove that _f_ is constant. | The points with the same value make an open set.
10 | 2 | 9.19 | A partial derivative of _f_ is 0 at each point of a convex open set. Prove that _f_ does not depend on this coordinate. Show that this can be false for a set with the form of a horseshoe. | Which straight lines are not in the set?
11 | 1 | 9.18 | Prove the product rule for gradients and the rule for the gradient of 1/_f_. | Calculate each coordinate separately.
12 | 3 | 9.18 | A formula describes a torus. Find the points where the gradient of the first or the third coordinate is 0. Which of them are a maximum or a minimum? Look also at a curve on the torus that is dense in it. | Calculate the partial derivatives.
13 | 1 | 9.18 | A curve has the constant distance 1 from the origin. Prove that its derivative is perpendicular to its position vector. | Differentiate |_f_|² = 1.
14 | 3 | 9.18 9.21 | Let _f_(0, 0) = 0 and _f_(_x_, _y_) = _x_³/(_x_² + _y_²). Prove that all directional derivatives exist, but that _f_ is not differentiable at (0, 0). | Compare the directional derivatives with a linear map.
15 | 3 | 9.18 | On each straight line through (0, 0) the function in the book has a strict local minimum at (0, 0). Prove that _f_ has no local minimum there. | Look at the points with _y_ = _x_².
16 | 2 | 9.24 | Let _f_(0) = 0 and _f_(_t_) = _t_ + 2_t_² sin(1/_t_). Prove that _f_′(0) = 1, but that _f_ is not one-to-one near 0. | Where is the derivative below 0?
17 | 2 | 9.24 | Let _f_(_x_, _y_) = (_e_^x^ cos _y_, _e_^x^ sin _y_). Prove that _f_ is one-to-one near each point, but not on the full plane. | Compare _y_ and _y_ + 2_π_.
18 | 2 | 9.24 | Answer the same questions for (_x_² − _y_², 2_xy_). | This is _z_² for _z_ = _x_ + _iy_.
19 | 2 | 9.28 | Three equations with four unknowns are given. For which three unknowns can you solve them? | Calculate the four determinants.
20 | 1 | 9.28 | Draw a picture of the implicit function theorem for one equation with two unknowns. | Draw the level curves.
21 | 2 | 9.18 9.28 | A polynomial of degree 3 in _x_ and _y_ is given. Find the points where its gradient is 0. Near which zeros can you not write the zero set as a function? | The gradient answers both questions.
22 | 2 | 9.18 9.28 | Do the same for a different polynomial of degree 3. | Use the method of Exercise 21.
23 | 1 | 9.28 | One equation with three variables is given. Prove that you can solve it near one point, and find two partial derivatives of the solution. | Use formula (58) of the book.
24 | 2 | 9.32 | A function from the plane to the plane is given. Find its rank and its range. | Calculate _f_~1~² + 4_f_~2~².
25 | 2 | 9.31 9.32 | _A_ is a linear map from ℝ^n^ to ℝ^m^. Prove: the dimension of the null space plus the dimension of the range is _n_. | Use the projection from the rank theorem.
26 | 1 | 7.18 9.39 | Show that _D_~12~_f_ can exist and be continuous although _D_~1~_f_ does not exist. | Use a function that has no derivative at any point.
27 | 2 | 9.41 | A function _f_ is given. Prove that _D_~12~_f_ and _D_~21~_f_ at (0, 0) are 1 and −1. | Calculate the first partial derivatives on the axes.
28 | 3 | 9.42 | A function _φ_(_x_, _t_) is given. Prove that you cannot exchange the derivative and the integral at _t_ = 0. | How large is the hump for small _t_?
29 | 1 | 9.41 | _f_ has continuous partial derivatives up to the order _k_. Prove that the order of differentiation is not important. | Exchange two derivatives that are next to each other.
30 | 2 | 5.15 9.15 | Prove Taylor’s theorem for functions of more than one variable. | Use a straight line and Taylor’s theorem of Chapter 5.
31 | 2 | 9.41 | The gradient of _f_ is 0 at a point. Show how the second derivatives tell you if it is a local maximum, a local minimum or neither. | Complete the square.
# 10 | page 288 | start with 9 16 20 21
1 | 2 | 10.2 10.4 | _H_ is a compact convex set with a nonempty interior. Define the integral over _H_, and prove that the order of integration is not important. | Use the method for the simplex in 10.4.
2 | 2 | 10.2 | Find a function on the plane for which the two orders of integration give 0 and 1. | Use humps with the integral 1 near the diagonal.
3 | 2 | 10.7 | Write a function near 0 as a product of primitive functions and one linear map. Then show that two primitive functions alone cannot exchange _x_ and _y_. | Follow the proof of 10.7, but start with the inverse of the linear map.
4 | 1 | 10.7 | Write one function in two different ways as a product of primitive functions. | First change one coordinate. Then change the other coordinate.
5 | 2 | 10.8 | Prove a theorem similar to 10.8 for compact sets in any metric space. | Use the functions from Exercise 22 of Chapter 4.
6 | 2 | 10.8 | Prove Theorem 10.8 with functions that have derivatives of all orders. | Use _e_^−1/x²^ from Chapter 8.
7 | 1 | 10.4 | Prove that the simplex is the smallest convex set that contains its corners. | Each point is a weighted mean of the corners.
8 | 1 | 10.9 | Calculate an integral over a parallelogram with a linear change of variables. | Send the unit square to the parallelogram.
9 | 2 | 10.9 | Prove the formula for integration with polar coordinates. | First remove one radius and a small disc. Then let the disc become smaller.
10 | 2 | 10.9 | Use polar coordinates to prove that the integral of _e_^−x²^ over ℝ is √_π_. | Calculate the square of the integral.
11 | 2 | 8.20 10.9 | Prove the formula for the beta function with a change of variables. | _u_ = _s_ − _st_, _v_ = _st_.
12 | 2 | 10.9 | A function sends the unit cube to the simplex. Prove that it is one-to-one in the interior, and calculate its Jacobian. | Calculate 1 minus the sum of all _x_~i~.
13 | 2 | 8.20 10.9 | Integrate a product of powers over the simplex. The volume of the simplex is 1/_k_!. | Use Exercise 12 and the beta function.
14 | 1 | 10.14 | Prove a formula for the sign of a permutation. | Count the pairs that are in the wrong order.
15 | 1 | 10.17 | How does the sign of a product of two forms change if you exchange the two forms? | Move one d_x_ at a time.
16 | 2 | 10.29 | Prove that the boundary of the boundary of a chain is 0. | Each small face occurs two times, with opposite signs.
17 | 1 | 10.29 | Write the unit square as a sum of two oriented triangles, and calculate its boundary. | The two parts on the diagonal cancel.
18 | 3 | 10.29 | Write the unit cube as a sum of six oriented simplexes, and calculate its boundary. | Use one simplex for each order of the three coordinates.
19 | 2 | 10.29 | Write the boundary of the unit cube with its six faces. | Compare the result with Exercise 18.
20 | 1 | 10.20 10.33 | Prove a formula for integration by parts with forms. | Use d(_fω_).
21 | 2 | 10.36 | Examine the form _η_ = (_x_ d_y_ − _y_ d_x_)/(_x_² + _y_²). Prove that its integral over a closed curve gives the index of the curve. | Calculate d_η_. Then change one curve continuously into the other.
22 | 3 | 10.37 | Examine a similar 2-form in ℝ³ without 0. Prove that it gives the area of a surface as you see it from 0. | Integrate it over a part of the sphere.
23 | 3 | 10.37 10.38 | Examine the similar forms in all dimensions. | Follow the steps in the book.
24 | 2 | 10.33 10.39 | _ω_ is a closed 1-form in a convex open set. Prove in a different way that _ω_ is exact. | Integrate on straight lines, and use Stokes’ theorem for a triangle.
25 | 2 | 10.35 | _ω_ is a 1-form, and its integral over each closed curve is 0. Prove that _ω_ is exact. | Then the integral between two points does not depend on the curve.
26 | 2 | 10.35 | Prove that each closed 1-form in ℝ³ without 0 is exact. | Each closed curve is the boundary of a surface that does not contain 0.
27 | 2 | 10.39 | _ω_ is a closed 2-form in a box. Find a 1-form _λ_ with d_λ_ = _ω_. | Integrate two times.
28 | 1 | 10.33 | Check Stokes’ theorem for a ring with an example. Calculate both sides. | Use the form _x_³ d_y_.
29 | 2 | 9.42 10.38 | Complete the details that the proof of 10.38 leaves out. | For a box the details are easy.
30 | 1 | 10.46 | Prove two properties of the normal vector. | Expand the determinant.
31 | 2 | 10.51 | Prove Green’s identities. Then prove: if ∇²_h_ = 0, the values of _h_ on the boundary determine _h_. | Use the divergence theorem for _g_∇_h_.
32 | 3 | 10.31 10.50 | Examine the Möbius band with Stokes’ theorem. It has only one side. | Its boundary, as a set, is one closed curve.
# 11 | page 332 | start with 1 2 5 6 10
1 | 1 | 11.23 11.24 | _f_ ≥ 0 on _E_, and ∫_f_ d_μ_ = 0. Prove that _f_ = 0 almost everywhere on _E_. | Look at the sets where _f_ > 1/_n_.
2 | 1 | 11.23 | The integral of _f_ over each measurable subset of _E_ is 0. Prove that _f_ = 0 almost everywhere on _E_. | Use the subset where _f_ ≥ 0.
3 | 1 | 11.17 | _f_~n~ is a sequence of measurable functions. Prove that the set of points where it converges is measurable. | Compare lim sup and lim inf.
4 | 1 | 11.27 | _f_ is integrable, and _g_ is bounded and measurable. Prove that _fg_ is integrable. | Find an integrable function that is at least |_fg_|.
5 | 1 | 11.31 | Find an example in which Fatou’s theorem has “<” and not “=”. | Let the functions change between two halves of an interval.
6 | 1 | 11.32 | Find functions _f_~n~ that converge uniformly to 0 on ℝ, but whose integrals are always 2. | Use a small height and a large width.
7 | 2 | 11.6 11.33 | When is a function Riemann integrable with respect to _α_? | Read the proof of 11.33 again, and use _μ_ for the length.
8 | 1 | 6.20 11.33 | _f_ is Riemann integrable, and _F_(_x_) is its integral from _a_ to _x_. Prove that _F_′ = _f_ almost everywhere. | Where is _f_ continuous?
9 | 2 | 11.24 11.32 | _f_ is Lebesgue integrable on [_a_, _b_], and _F_(_x_) is its integral from _a_ to _x_. Prove that _F_ is continuous. | Use the dominated convergence theorem.
10 | 1 | 11.35 | The measure of _X_ is finite. Prove that each function in _L_² is integrable. Show that this is false on ℝ. | Use the Schwarz inequality with _g_ = 1.
11 | 2 | 11.42 | Prove that the space of integrable functions is a complete metric space. | Copy the proof of 11.42.
12 | 2 | 11.32 | _f_(_x_, _y_) is bounded, continuous in _x_ for each _y_, and continuous in _y_ for each _x_. Is its integral over _y_ continuous in _x_? | The function has a constant bound.
13 | 1 | 2.37 11.37 | Prove that the functions sin _nx_ on [−_π_, _π_] make a closed and bounded set in _L_² that is not compact. | Calculate the distance between two of them.
14 | 1 | 11.18 | Prove that a complex function is measurable if and only if the inverse image of each open set is measurable. | Each open set in the plane is a union of countably many rectangles.
15 | 2 | 11.5 11.10 | Find an additive set function on elementary sets that is not regular. Prove that you cannot extend it to a countably additive one. | Look at (0, 1/_n_].
16 | 2 | 8.12 11.32 | Prove: on a set with positive measure, no subsequence of the functions sin _nx_ converges at every point. | Integrate sin and sin² over this set.
17 | 2 | 8.12 11.39 | _E_ is a measurable set with positive measure in (−_π_, _π_), and _δ_ > 0. Prove that sin _nx_ ≥ _δ_ for all _x_ in _E_ is true only for finitely many _n_. | Use Bessel’s inequality for the function that is 1 on _E_.
18 | 2 | 11.35 | _f_ and _g_ are in _L_². When is the Schwarz inequality an equality? | Compare Exercise 15 of Chapter 1. Here the result is true almost everywhere.
