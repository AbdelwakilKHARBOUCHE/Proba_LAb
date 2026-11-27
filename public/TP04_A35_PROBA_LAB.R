# TP 04 — Methodes de Monte-Carlo
set.seed(35)

# Exercice 1 — Approximation de pi
N <- 10000
u <- runif(N, -1, 1)
v <- runif(N, -1, 1)
dans_disque <- (u^2 + v^2 <= 1)
pi_estime <- 4 * mean(dans_disque)
pi_estime
# Nuage de points : disque inscrit dans le carre
plot(u, v, pch = 16, cex = 0.35,
     col = ifelse(dans_disque, "steelblue", "orange"),
     asp = 1, xlab = "U", ylab = "V")

# Comparaison pour plusieurs tailles
taille <- c(100, 500, 1000, 5000, 10000, 50000)
estimations_pi <- sapply(taille, function(n) {
  4 * mean(runif(n, -1, 1)^2 + runif(n, -1, 1)^2 <= 1)
})
data.frame(N = taille, estimation = estimations_pi,
           erreur_absolue = abs(estimations_pi - pi))

# Exercice 2 — Integration de exp(-x^2) sur [0,1]
f <- function(x) exp(-x^2)
set.seed(35)
N <- 100000
u <- runif(N)
Y <- f(u)
I_estime <- mean(Y)
erreur_type <- sd(Y) / sqrt(N)
IC95 <- I_estime + c(-1, 1) * qnorm(0.975) * erreur_type
c(estimation = I_estime, erreur_type = erreur_type,
  IC_bas = IC95[1], IC_haut = IC95[2])
integrate(f, 0, 1)$value

# Exercice 3 — Convergence et RMSE
set.seed(35)
N_values <- c(100, 500, 1000, 5000, 10000, 50000)
B <- 100
reference <- integrate(f, 0, 1)$value
rmse <- sapply(N_values, function(n) {
  estimates <- replicate(B, mean(f(runif(n))))
  sqrt(mean((estimates - reference)^2))
})
plot(N_values, rmse, log = "xy", type = "b",
     xlab = "N", ylab = "RMSE", main = "Convergence Monte-Carlo")
