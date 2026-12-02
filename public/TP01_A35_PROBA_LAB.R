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
