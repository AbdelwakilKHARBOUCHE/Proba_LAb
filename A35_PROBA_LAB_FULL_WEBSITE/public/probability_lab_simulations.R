# A35 PROBA LAB — Phase 05
# Simulation des six lois usuelles avec R base
# Explore. Experiment. Understand.

set.seed(123)
n <- 10000

# Choisir une loi : "normale", "uniforme", "bernoulli",
# "binomiale", "poisson" ou "exponentielle".
loi <- "normale"

if (loi == "normale") {
  mu <- 0
  sigma <- 1
  x <- rnorm(n, mean = mu, sd = sigma)
  densite <- function(z) dnorm(z, mean = mu, sd = sigma)
  esperance_theorique <- mu
  variance_theorique <- sigma^2
  titre <- "Loi normale"
} else if (loi == "uniforme") {
  a <- 0
  b <- 1
  stopifnot(b > a)
  x <- runif(n, min = a, max = b)
  densite <- function(z) dunif(z, min = a, max = b)
  esperance_theorique <- (a + b) / 2
  variance_theorique <- (b - a)^2 / 12
  titre <- "Loi uniforme"
} else if (loi == "bernoulli") {
  p <- 0.5
  x <- rbinom(n, size = 1, prob = p)
  densite <- function(z) dbinom(z, size = 1, prob = p)
  esperance_theorique <- p
  variance_theorique <- p * (1 - p)
  titre <- "Loi de Bernoulli"
} else if (loi == "binomiale") {
  m <- 10
  p <- 0.4
  x <- rbinom(n, size = m, prob = p)
  densite <- function(z) dbinom(z, size = m, prob = p)
  esperance_theorique <- m * p
  variance_theorique <- m * p * (1 - p)
  titre <- "Loi binomiale"
} else if (loi == "poisson") {
  lambda <- 4
  x <- rpois(n, lambda = lambda)
  densite <- function(z) dpois(z, lambda = lambda)
  esperance_theorique <- lambda
  variance_theorique <- lambda
  titre <- "Loi de Poisson"
} else if (loi == "exponentielle") {
  lambda <- 1
  x <- rexp(n, rate = lambda)
  densite <- function(z) dexp(z, rate = lambda)
  esperance_theorique <- 1 / lambda
  variance_theorique <- 1 / lambda^2
  titre <- "Loi exponentielle"
} else {
  stop("Loi inconnue : choisir une loi parmi les six proposées.")
}

# 1. Résumé numérique : empirique vs théorique
resultats <- data.frame(
  Indicateur = c("Moyenne", "Variance", "Ecart-type"),
  Empirique = c(mean(x), var(x), sd(x)),
  Theorique = c(esperance_theorique, variance_theorique,
                sqrt(variance_theorique))
)
print(titre)
print(resultats, row.names = FALSE)

# 2. Représentation graphique
if (loi %in% c("bernoulli", "binomiale", "poisson")) {
  valeurs <- sort(unique(x))
  freq <- table(factor(x, levels = valeurs)) / n
  barplot(freq, names.arg = valeurs, col = "#F47735",
          main = paste("Fréquences empiriques —", titre),
          xlab = "Valeur", ylab = "Fréquence")
  points(seq_along(valeurs) + 0.5,
         densite(valeurs), pch = 19, col = "#A47A24")
} else {
  hist(x, probability = TRUE, breaks = 35, col = "#F7B38D",
       border = "white", main = paste("Simulation —", titre),
       xlab = "Valeur simulée")
  courbe_x <- seq(min(x), max(x), length.out = 400)
  lines(courbe_x, densite(courbe_x), col = "#A47A24", lwd = 2)
}

# 3. Illustration des fonctions d(), p(), q() et r()
# Exemple normal standard : adapter le préfixe selon la loi.
cat("\nExemple normal standard\n")
cat("Densité en 0 :", dnorm(0), "\n")
cat("P(X <= 1.96) :", pnorm(1.96), "\n")
cat("Quantile 97.5 % :", qnorm(0.975), "\n")
cat("5 observations :", paste(round(rnorm(5), 3), collapse = ", "), "\n")

# 4. Calcul d'une probabilité sur un intervalle
# Exemple normal : P(-1 <= X <= 1)
probabilite <- pnorm(1) - pnorm(-1)
cat("P(-1 <= Z <= 1) pour Z~N(0,1) :", probabilite, "\n")
