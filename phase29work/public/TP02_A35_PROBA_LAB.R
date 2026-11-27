# TP 02 — Loi binomiale : théorie et expérience
set.seed(123)

n <- 5000
m <- 10
p <- 0.3

# 1. Simulation
x <- rbinom(n, size = m, prob = p)

# 2. Fréquences empiriques
valeurs <- 0:m
freq_emp <- as.numeric(table(factor(x, levels = valeurs))) / n

# 3. Probabilités théoriques
prob_theo <- dbinom(valeurs, size = m, prob = p)

comparaison <- data.frame(
  k = valeurs,
  frequence_empirique = freq_emp,
  probabilite_theorique = prob_theo
)
print(comparaison)

# 4. Représentation
barplot(rbind(freq_emp, prob_theo),
        beside = TRUE,
        names.arg = valeurs,
        col = c("#F47735", "#D6B66C"),
        legend.text = c("Empirique", "Théorique"),
        xlab = "k", ylab = "Probabilité",
        main = "Loi binomiale B(10, 0.3)")
