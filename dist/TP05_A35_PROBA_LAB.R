# TP 05 — Marche aleatoire simple sur Z
set.seed(35)

# Exercice 1 — Une trajectoire
n <- 1000
increments <- sample(c(-1, 1), n, replace = TRUE, prob = c(0.5, 0.5))
S <- c(0, cumsum(increments))
plot(0:n, S, type = "l", xlab = "Temps n", ylab = "Position S_n",
     main = "Une marche aleatoire symetrique")
abline(h = 0, lty = 2)

# Exercice 2 — Vingt trajectoires
mat <- replicate(20, c(0, cumsum(sample(c(-1, 1), n, replace = TRUE))))
matplot(0:n, mat, type = "l", lty = 1, col = rainbow(20),
        xlab = "Temps", ylab = "Position", main = "20 trajectoires")

# Exercice 3 — Distribution des positions finales
B <- 10000; n <- 500
positions <- replicate(B, sum(sample(c(-1, 1), n, replace = TRUE)))
c(moyenne_empirique = mean(positions),
  variance_empirique = var(positions),
  moyenne_theorique = 0, variance_theorique = n)

# Exercice 4 — Histogramme et approximation normale
hist(positions, probability = TRUE, breaks = 35,
     main = "Positions finales", xlab = "S_n")
xx <- seq(min(positions), max(positions), length.out = 500)
lines(xx, dnorm(xx, mean = 0, sd = sqrt(n)), col = "red", lwd = 2)
# Les positions accessibles ont la parite de n (ici des entiers pairs).
