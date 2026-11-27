# TP 04 — Intégration Monte-Carlo
set.seed(123)
f <- function(x) exp(-x^2)
a <- 0; b <- 1

# Référence numérique
reference <- integrate(f, lower = a, upper = b)$value

# Estimations pour plusieurs tailles
N <- c(100, 1000, 10000, 100000)
resultats <- data.frame(n = N, estimation = NA, erreur_type = NA)
for (i in seq_along(N)) {
  U <- runif(N[i], min = a, max = b)
  resultats$estimation[i] <- (b-a) * mean(f(U))
  resultats$erreur_type[i] <- (b-a) * sd(f(U)) / sqrt(N[i])
}
resultats$erreur_absolue <- abs(resultats$estimation - reference)
print(resultats)
reference
