# TP 02 — Manipulation des lois de probabilité

# Exercice 1 — Fonctions d, p, q, r : loi binomiale
dbinom(4, size = 12, prob = 0.3)
pbinom(4, size = 12, prob = 0.3)
qbinom(0.95, size = 12, prob = 0.3)
set.seed(35)
x <- rbinom(1000, size = 12, prob = 0.3)
mean(x); var(x)
12 * 0.3; 12 * 0.3 * (1 - 0.3)
hist(x, breaks = -0.5:12.5, main = "Binomiale B(12, 0.3)")

# Exercice 2 — Lois discrètes
# Poisson(lambda = 3.5)
dpois(2, lambda = 3.5); ppois(2, lambda = 3.5)
qpois(0.95, lambda = 3.5); rpois(10, lambda = 3.5)
# Geometrique : nombre d'echecs avant le premier succes
dgeom(2, prob = 0.25); pgeom(2, prob = 0.25)
qgeom(0.95, prob = 0.25); rgeom(10, prob = 0.25)
# Binomiale negative : nombre d'echecs avant 4 succes
dnbinom(3, size = 4, prob = 0.4)
pnbinom(3, size = 4, prob = 0.4)
qnbinom(0.95, size = 4, prob = 0.4)
rnbinom(10, size = 4, prob = 0.4)
# Hypergeometrique : m succes, n echecs, tirage k
dhyper(4, m = 20, n = 30, k = 10)
phyper(4, m = 20, n = 30, k = 10)
qhyper(0.95, m = 20, n = 30, k = 10)
rhyper(10, m = 20, n = 30, k = 10)

# Exercice 3 — Exemple continu : normale N(2, 3^2)
dnorm(1, mean = 2, sd = 3)
pnorm(2, mean = 2, sd = 3) - pnorm(-1, mean = 2, sd = 3)
qnorm(0.95, mean = 2, sd = 3)
set.seed(35)
x <- rnorm(2000, mean = 2, sd = 3)
hist(x, probability = TRUE)
curve(dnorm(x, mean = 2, sd = 3), add = TRUE)

# Exercice 4 — Exact contre empirique
a <- -1; b <- 2
prob_exacte <- pnorm(b, 2, 3) - pnorm(a, 2, 3)
prob_empirique <- mean(x >= a & x <= b)
c(exacte = prob_exacte, empirique = prob_empirique)
