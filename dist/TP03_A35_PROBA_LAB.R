# TP 03 — Simulation et estimation statistique
set.seed(35)

# Exercice 1 — Estimation
x <- rnorm(1000, mean = 5, sd = 2)
mean(x); var(x); sd(x)
c(moyenne_theorique = 5, variance_theorique = 4, ecart_type_theorique = 2)

# Exercice 2 — Loi des grands nombres
x <- rnorm(5000, 5, 2)
M_n <- cumsum(x) / seq_along(x)
plot(M_n, type = "l", xlab = "n", ylab = "Moyenne cumulee")
abline(h = 5, col = "red", lwd = 2)

# Exercice 3 — Theoreme central limite
M <- 5000; n <- 40
moyennes <- replicate(M, mean(rnorm(n, 5, 2)))
hist(moyennes, probability = TRUE, breaks = 35,
     main = "Distribution des moyennes", xlab = "Moyenne")
curve(dnorm(x, mean = 5, sd = 2 / sqrt(40)),
      add = TRUE, col = "red", lwd = 2)

# Exercice 4 — Biais, variance et MSE
tailles <- c(30, 100, 500, 2000, 10000)
M <- 1000
resultats <- do.call(rbind, lapply(tailles, function(n) {
  estimations <- replicate(M, mean(rnorm(n, 5, 2)))
  biais <- mean(estimations) - 5
  variance <- var(estimations)
  mse <- mean((estimations - 5)^2)
  data.frame(n = n, biais = biais, variance = variance,
             MSE = mse, MSE_theorique = 4 / n)
}))
print(resultats)
matplot(resultats$n, resultats[, c("MSE", "MSE_theorique")],
        log = "xy", type = "b", lty = 1, pch = 1:2,
        xlab = "Taille n", ylab = "MSE")
legend("topright", c("MSE simulee", "4/n"), pch = 1:2, lty = 1)
