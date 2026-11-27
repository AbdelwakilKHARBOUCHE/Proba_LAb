# TP 01 — Statistiques descriptives & simulation
set.seed(123)

# 1. Générer un échantillon
n <- 1000
x <- rnorm(n, mean = 5, sd = 2)

# 2. Statistiques descriptives
mean(x)
var(x)
sd(x)
median(x)
quantile(x)
summary(x)

# 3. Représentations graphiques
par(mfrow = c(1, 2))
hist(x, probability = TRUE, col = "#F47735",
     main = "Histogramme", xlab = "Valeurs")
boxplot(x, horizontal = TRUE, col = "#D6B66C",
        main = "Boîte à moustaches")
par(mfrow = c(1, 1))
