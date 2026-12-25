/* book.js: every numbered item in chapters 1 to 11, in the book's order.
   Each entry is  mode + board + a short label in our own words.
   mode   d = duel (an any/some game), b = build (no opponent: assemble it), m = margin note
   board  l line, u umbrellas, r running total, w window, s slabs, t sheet, p pairs, k blocks */
(function (G) {
  'use strict';
  const BOARDS = {
    l: ['Line', 'violet', 'Points, gaps and sequences on the number line'],
    u: ['Umbrellas', 'blue', 'Covers, compact sets and measure'],
    r: ['Running total', 'pink', 'Series, power series and Fourier sums'],
    w: ['Window', 'orange', 'Graphs with a tolerance: limits, continuity, derivatives'],
    s: ['Slabs', 'orchid', 'Area cut into strips: integrals'],
    t: ['Sheet', 'teal', 'The plane and space, bent by a map'],
    p: ['Pairs', 'sky', 'Matching one set with another: counting infinity'],
    k: ['Blocks', 'gold', 'Algebra you put together'],
    '-': ['Margin', 'grey', 'Notation and remarks, shown beside the board']
  };
  const RAW = [
    ['The real and complex number systems', `dl√2 leaves a gap
dlA fraction between any two
m-Words for sets
m-The letter Q
blWhat an order is
m-Ordered sets
dlBounded above
dlLeast upper bound
dlSups inside and outside a set
dlThe least-upper-bound property
dlSups give you infs
bkField axioms
m-Shorthand in a field
bkWhat follows from adding
bkWhat follows from multiplying
bkZero products and signs
bkOrdered fields
bkSigns and squares
blThe real numbers exist
dlSmall steps pass any number; fractions are everywhere
dlEvery positive number has an nth root
blDecimals
m-Adding ±∞
bkComplex numbers as pairs
bkThey form a field
bkReal numbers inside them
m-The symbol i
bki² = −1
bk(a, b) = a + bi
bkConjugates
bkRules for conjugates
bkAbsolute value
btRules for |z|
m-The Σ sign
bkSchwarz inequality
bkEuclidean space
btLength and the triangle inequality
m-Euclidean space as a metric space`],
    ['Basic topology', `bpWhat a function is
bpImage and inverse image
dpSame size means a perfect pairing
dpFinite, countable, uncountable
dpThe integers are countable
dpInfinite sets match a part of themselves
m-Sequences
dpInfinite parts of countable sets
bkUnions and intersections
dlFamilies of intervals
bkAlgebra of sets
dpCountably many countable sets
dpTuples, and all the fractions
dp0–1 sequences cannot be listed
bkWhat a distance is
btExamples of distances
dtIntervals, balls, convex sets
dtOpen, closed, limit point, dense
dtEvery neighbourhood is open
dtLimit points have endless company
dtSeven sets to sort
bkDe Morgan's law
dtOpen inside means closed outside
dtWhich unions and intersections stay open
dlInfinite intersections can fail
btClosure
dtThe smallest closed set around E
dlSup E touches E
dtOpen relative to a subset
dtRelative open sets come from open sets
duOpen covers
duCompact sets
duCompactness ignores the surroundings
duCompact sets are closed
duClosed parts of compact sets
duCompact sets that always meet
duInfinite subsets pile up somewhere
dlNested intervals share a point
dtNested boxes share a point
duEvery closed box is compact
duHeine–Borel
dtWeierstrass: bounded and infinite
dpPerfect sets are uncountable
dlThe Cantor set
dtConnected sets
dlSeparated is more than disjoint
dlConnected on the line means no holes`],
    ['Numerical sequences and series', `dlConvergence
dlLimits are unique
dlAdding and multiplying limits
dtLimits one coordinate at a time
dlSubsequences
dlCompact sets trap a subsequence
dlSubsequential limits form a closed set
dlCauchy sequences
dlDiameter of the tail
dlShrinking compact sets meet in one point
dlCauchy and convergent
dlComplete spaces
blMonotonic sequences
dlMonotonic and bounded converges
dlGoing to infinity
dlUpper and lower limits
dlWhat lim sup promises
dlThree lim sup examples
dlComparing lim sups
dlFive famous limits
drSeries as running totals
drCauchy test for series
drTerms must go to 0
drPositive terms: bounded is enough
drComparison test
drGeometric series
drCondensation: keep only the powers of 2
drΣ 1/nᵖ
drAdding a logarithm
bre as a sum
dre as the limit of (1 + 1/n)ⁿ
dre is irrational
drRoot test
drRatio test
drWhen the tests disagree
m-Which test is stronger
drRoots against ratios
brPower series
drRadius of convergence
drFive radii
bkSummation by parts
drDirichlet's test
drAlternating series
drOn the edge of the circle
drAbsolute convergence gives convergence
m-Why absolute matters
drAdding two series
bkMultiplying two series
drA product that diverges
drMertens: one absolute series is enough
drAbel: if the product converges, it is AB
bpRearrangements
drA rearrangement with a new total
drRiemann: any total you like
drAbsolute sums ignore the order`],
    ['Continuity', `dwLimit of a function
dwLimits through sequences
m-f + g, fg and f/g
dwAlgebra of limits
dwContinuous at a point
dwContinuity as a limit
dwChains of continuous maps
dwOpen sets pull back to open sets
dwSums and products stay continuous
dtContinuity one coordinate at a time
dwPolynomials and |x|
m-Which space is the domain
dwBounded maps
duContinuous images of compact sets
duThose images are closed and bounded
dwA highest and a lowest point
dwContinuous inverses
dwUniform continuity
dwCompact lets you move first
dwWhat breaks without compact
dtWrapping an interval onto a circle
dtContinuous images stay connected
dwIntermediate values
dwThe converse fails
dwLimits from one side
dwTwo kinds of discontinuity
dwFour broken functions
bwMonotonic functions
dwMonotonic functions have one-sided limits
dpAt most countably many jumps
bwJumps wherever you want them
bwNeighbourhoods of ∞
dwLimits at ∞
dwAlgebra with ∞`],
    ['Differentiation', `dwThe derivative
dwDifferentiable means continuous
bkSum, product, quotient
bkPolynomials
dwChain rule
dwx sin(1/x) and x² sin(1/x)
dwLocal maximum
dwFlat at the top
dwMean value theorem for two functions
dwMean value theorem
dwSign of f′ and direction of f
dwDerivatives skip no value
dwL'Hospital's rule
m-Second derivatives and beyond
dwTaylor's theorem
m-Derivatives of vector functions
dtOn a circle the mean value theorem fails
dtL'Hospital fails for complex values
dtThe inequality that survives`],
    ['The Riemann–Stieltjes integral', `bsCuts, upper sums, lower sums
bsWeighting the cuts by α
bsFiner cuts
dsFiner cuts squeeze the sums
dsLower never passes upper
dsThe ε test for integrals
dsAny sample point will do
dsContinuous functions
dsMonotonic functions
dsFinitely many breaks
dsA function of an integrable function
dsAdding and scaling integrals
bsProducts and absolute values
bsThe unit step
dsA step picks out one value
dsMany steps make a series
dsWhen α has a derivative
m-Sums and integrals in one notation
bsChange of variable
dsThe area function
dsFundamental theorem of calculus
bkIntegration by parts
m-Integrals of vector functions
bsFundamental theorem for vectors
btSize of an integral, integral of the size
dtLength of a curve
dtLength as an integral`],
    ['Sequences and series of functions', `dwPointwise convergence
dwTwo limits, two answers
dwContinuous terms, broken sum
dwA limit that is continuous nowhere
dwDerivatives that run away
dsArea that escapes
dwUniform convergence
dwCauchy test, uniform version
dwThe largest error goes to 0
dwWeierstrass M-test
dwSwapping two limits
dwUniform limits stay continuous
duWhen pointwise is enough
bwThe space of continuous functions
dwThat space is complete
dsSwapping limit and integral
dwSwapping limit and derivative
dwContinuous everywhere, differentiable nowhere
dwBounded families
dwsin nx has no convergent subsequence
dwBounded is still not enough
dwEquicontinuous families
dpThe diagonal trick
dwUniform convergence gives equicontinuity
duBounded and equicontinuous is enough
dwPolynomials get close to any continuous function
dwPolynomials close to |x|
bkAlgebras of functions
dwTheir closure is an algebra too
dwSeparating points
dwHit two values at once
duStone's theorem
dwThe complex version`],
    ['Some special functions', `dwPower series behave
drAbel's theorem
drSwapping a double sum
drMoving the centre
dwEqual often enough means equal
dwThe exponential function
btSine, cosine and π
dtEvery polynomial has a root
brTrigonometric polynomials
bkOrthogonal functions
drFourier sums are the best fit
drBessel's inequality
brFourier series
drWhen a Fourier series converges
dwTrigonometric sums get close to anything
drParseval's theorem
bsThe gamma function
bsGamma fills in the factorials
dwOnly one function does that
bsThe beta function
bkWhat gamma and beta give
dwStirling's formula`],
    ['Functions of several variables', `bkVectors, spans, bases
bkDimension
bkBases always exist
btLinear maps
btOne-to-one means onto
dtThe size of a linear map
dtRules for that size
dtInvertible maps stay invertible nearby
bkMatrices
m-The derivative as a linear map
dtThe derivative in many variables
dtThere is only one derivative
m-Notes on f′(x)
btThe derivative of a linear map
dtChain rule in many variables
btPartial derivatives
btPartials fill the matrix
btGradient and direction
dtA small derivative means small moves
dtContinuously differentiable maps
dtContinuous partials are enough
dtContractions
dtEvery contraction has one fixed point
dtInverse function theorem
dtOpen sets map to open sets
m-Splitting the variables
bkThe linear case, solved
dtImplicit function theorem
bkA worked system
btNull space, range, rank
btProjections
dtRank theorem
bkDeterminants
bkRules for determinants
bkDeterminant of a product
bkZero determinant, no inverse
m-Any basis gives the same value
btJacobians
m-Second partial derivatives
dtA mean value theorem on a rectangle
dtWhen the order of partials does not matter
dsDifferentiating under the integral
bsA Gaussian example`],
    ['Integration of differential forms', `bsIntegrals over boxes
dsThe order of integration does not matter
bsSupport
dsIntegrating over a simplex
btMoves that change one coordinate
btFlips
btBreaking a map into simple moves
duPartitions of unity
btChange of variables
btSurfaces
bkDifferential forms
btThree first integrals
bkRules for dx
bkBasic forms
dtOnly one standard form
bkMultiplying basic forms
bkMultiplying any forms
bkThe operator d
btIntegrals that only see the endpoints
bkd applied twice gives 0
bkPulling a form back
bkPulling back keeps the rules
bkPulling back twice
btIntegrate on the surface or on its map
btThe same for a composed surface
btSimplexes
btSwapping corners flips the sign
bkChains
btThe boundary of a simplex
btCurved simplexes
btWhich way a boundary runs
btA sphere has no edge
btStokes' theorem
dtClosed and exact forms
m-Notes on closed forms
dtA form that counts turns around a hole
dtThe same around a point in space
btAn antiderivative in one coordinate
dtNo holes: closed means exact
btBending space keeps this true
m-Boxes as simplexes
btGradient, curl, divergence
dtFields with a potential
btThe volume form
btGreen's theorem
btNormals and area
btA torus
bt1-forms along a curve
bt2-forms through a surface
btStokes' formula in space
btThe divergence theorem`],
    ['The Lebesgue theory', `bkRings of sets
bkAdditive set functions
duGrowing sets
bsSets built from boxes
duSqueezed between closed and open
duVolume is regular
duOuter measure
duOuter measure under countable sums
duMeasurable sets
duMeasurable sets survive countable steps
duOpen, closed and null sets
m-Measure spaces
bsMeasurable functions
bsContinuous ones are measurable
bsFour ways to say it
bsThe absolute value is measurable
bsSups and limits stay measurable
bsCombining two functions
bsSimple functions
dsSimple functions get close to any
dsThe Lebesgue integral
bsPositive and negative parts
bsFirst rules
bsThe integral as a measure
m-Almost everywhere
bsSize of an integral, integral of the size
bsBelow something integrable
dsMonotone convergence
bsIntegrals add
bsSwapping sum and integral
dsFatou's theorem
dsDominated convergence
dsRiemann against Lebesgue
bkSquare-integrable functions
bkSchwarz inequality for functions
bkTriangle inequality for functions
m-L² as a metric space
dwContinuous functions are dense in L²
brOrthonormal functions
drFourier series converge in L²
drConvergence in L²
drL² is complete
drRiesz–Fischer
brComplete orthonormal sets
brParseval for complete sets`]
  ];
  const CH = RAW.map(([title, txt], c) => ({
    n: c + 1, title,
    items: txt.split('\n').map((s, i) => ({ id: (c + 1) + '.' + (i + 1), mode: s[0], board: s[1], label: s.slice(2) }))
  }));
  G.Book = { BOARDS, CH, all: CH.flatMap(c => c.items) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
