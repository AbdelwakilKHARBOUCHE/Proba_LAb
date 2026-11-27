# A35 PROBA LAB — Monte-Carlo, Exercice 2 : marche aléatoire symétrique
# Modèle du cours : S_0 = 0 et S_n = X_1 + ... + X_n
# Les X_i sont iid, P(X_i = 1) = P(X_i = -1) = 1/2.
set.seed(2026)
n <- 100
M <- 12

simuler_marche <- function(n) {
  pas <- sample(c(-1, 1), size = n, replace = TRUE, prob = c(0.5, 0.5))
  c(0, cumsum(pas))
}

trajectoires <- replicate(M, simuler_marche(n))
matplot(0:n, trajectoires, type = "l", lty = 1,
        col = grDevices::adjustcolor("#F47735", alpha.f = 0.55),
        xlab = "Nombre de pas n", ylab = "Position S_n",
        main = "Marche aléatoire symétrique sur Z")
abline(h = 0, col = "grey40", lty = 2)

positions_finales <- trajectoires[n + 1, ]
cat("Moyenne empirique de S_n :", mean(positions_finales), "\n")
cat("Variance empirique de S_n :", var(positions_finales), "\n")
cat("Espérance théorique : 0\nVariance théorique :", n, "\n")
hist(positions_finales, breaks = "FD", col = "grey85", border = "white",
     main = "Positions finales après n pas", xlab = "S_n")
