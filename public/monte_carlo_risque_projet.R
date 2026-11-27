# A35 PROBA LAB — Monte-Carlo : risque de retard d'un projet
# Modèle pédagogique PERT à trois tâches successives.
# Les durées sont des hypothèses illustratives, à adapter au projet étudié.

set.seed(2026)
N <- 20000
deadline <- 30

# Tirage d'une loi triangulaire sans package externe.
rtri <- function(n, min, mode, max) {
  u <- runif(n)
  split <- (mode - min) / (max - min)
  ifelse(
    u < split,
    min + sqrt(u * (max - min) * (mode - min)),
    max - sqrt((1 - u) * (max - min) * (max - mode))
  )
}

# Trois tâches : conception, développement, tests (jours)
conception <- rtri(N, min = 3, mode = 5, max = 8)
developpement <- rtri(N, min = 8, mode = 12, max = 20)
tests <- rtri(N, min = 3, mode = 5, max = 9)

duree_totale <- conception + developpement + tests
prob_retard <- mean(duree_totale > deadline)

cat("Durée moyenne :", round(mean(duree_totale), 2), "jours\n")
cat("Probabilité de retard :", round(100 * prob_retard, 2), "%\n")
cat("Quantile P90 :", round(quantile(duree_totale, 0.90), 2), "jours\n")

hist(duree_totale, breaks = 40, probability = TRUE,
     col = "grey85", border = "white",
     main = "Durée totale simulée du projet",
     xlab = "Durée (jours)")
abline(v = deadline, col = "red", lwd = 3, lty = 2)
legend("topright", legend = paste("Date limite :", deadline, "jours"),
       col = "red", lty = 2, lwd = 3, bty = "n")
