# TP 03 — TCL et approximation de Moivre-Laplace
set.seed(123)
Nsim <- 10000
n <- 50
p <- 0.4

# S suit B(n, p)
S <- rbinom(Nsim, size = n, prob = p)

# Centrage et réduction
Z <- (S - n * p) / sqrt(n * p * (1 - p))
hist(Z, probability = TRUE, breaks = 35,
     col = "#F47735",
     main = "Variable centrée-réduite",
     xlab = "Z")
curve(dnorm(x), add = TRUE, col = "#A47A24", lwd = 2)

# Probabilité exacte et approximation normale
a <- 15
b <- 25
prob_exacte <- pbinom(b, size = n, prob = p) -
               pbinom(a - 1, size = n, prob = p)

mu <- n * p
sigma <- sqrt(n * p * (1 - p))

# Correction de continuité
prob_normale <- pnorm(b + 0.5, mean = mu, sd = sigma) -
                pnorm(a - 0.5, mean = mu, sd = sigma)

c(exacte = prob_exacte, approximation_normale = prob_normale)
