# A35 PROBA LAB — Pack complet des travaux pratiques



# ========================================
# TP01_A35_PROBA_LAB.R
# ========================================

# TP 01 — Statistiques descriptives & simulation
set.seed(123)
n <- 1000
x <- rnorm(n, mean = 5, sd = 2)

mean(x)
var(x)
sd(x)
median(x)
quantile(x)
summary(x)

par(mfrow = c(1, 2))
hist(x, probability = TRUE, col = "#F47735",
     main = "Histogramme", xlab = "Valeurs")
boxplot(x, horizontal = TRUE, col = "#D6B66C",
        main = "Boîte à moustaches")
par(mfrow = c(1, 1))

# Interprétation : comparer aux valeurs théoriques
# E(X) = 5 et Var(X) = 4.


# ========================================
# TP02_A35_PROBA_LAB.R
# ========================================

# TP 02 — Loi binomiale : théorie et expérience
set.seed(123)
n <- 5000
m <- 10
p <- 0.3

x <- rbinom(n, size = m, prob = p)
valeurs <- 0:m
freq_emp <- as.numeric(table(factor(x, levels = valeurs))) / n
prob_theo <- dbinom(valeurs, size = m, prob = p)

comparaison <- data.frame(
  k = valeurs,
  frequence_empirique = freq_emp,
  probabilite_theorique = prob_theo
)
print(comparaison)

barplot(rbind(freq_emp, prob_theo),
        beside = TRUE,
        names.arg = valeurs,
        col = c("#F47735", "#D6B66C"),
        legend.text = c("Empirique", "Théorique"),
        xlab = "k", ylab = "Probabilité",
        main = "Loi binomiale B(10, 0.3)")

# Les fréquences empiriques approchent les probabilités
# théoriques quand la taille de l'échantillon augmente.


# ========================================
# TP03_A35_PROBA_LAB.R
# ========================================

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
