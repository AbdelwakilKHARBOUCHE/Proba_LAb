# ==================== TP 01 ====================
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


# ==================== TP 02 ====================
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


# ==================== TP 03 ====================
# TP 03 — TCL et approximation de Moivre-Laplace
set.seed(123)

# Paramètres
Nsim <- 10000
n <- 50
p <- 0.4

# 1. Sommes de Bernoulli : S suit B(n, p)
S <- rbinom(Nsim, size = n, prob = p)

# 2. Centrage et réduction
Z <- (S - n * p) / sqrt(n * p * (1 - p))

hist(Z, probability = TRUE, breaks = 35,
     col = "#F47735",
     main = "Variable centrée-réduite",
     xlab = "Z")
curve(dnorm(x), add = TRUE, col = "#A47A24", lwd = 2)

# 3. Probabilité exacte et approximation normale
a <- 15
b <- 25

prob_exacte <- pbinom(b, size = n, prob = p) -
               pbinom(a - 1, size = n, prob = p)

mu <- n * p
sigma <- sqrt(n * p * (1 - p))

# Correction de continuité : [a - 0.5, b + 0.5]
prob_normale <- pnorm(b + 0.5, mean = mu, sd = sigma) -
                pnorm(a - 0.5, mean = mu, sd = sigma)

c(exacte = prob_exacte, approximation_normale = prob_normale)


# ==================== TP 04 ====================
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


# ==================== TP 05 ====================
# TP 05 — Chaîne de Markov à deux états
set.seed(123)
# Etats : 1 = Soleil ; 2 = Pluie
P <- matrix(c(0.8, 0.2,
              0.4, 0.6), nrow = 2, byrow = TRUE)
rownames(P) <- colnames(P) <- c("Soleil", "Pluie")
P

# Distribution après n jours
pi0 <- c(1, 0)
pi <- pi0
for (jour in 1:30) pi <- as.numeric(pi %*% P)
names(pi) <- c("Soleil", "Pluie")
pi

# Simulation d'une trajectoire de 10000 jours
N <- 10000
etat <- integer(N)
etat[1] <- 1
for (i in 2:N) {
  etat[i] <- sample(1:2, size = 1, prob = P[etat[i-1], ])
}
prop.table(table(factor(etat, levels = 1:2, labels = c("Soleil", "Pluie"))))


# ==================== TP 06 ====================
# TP 06 — Monte-Carlo et stratégie F1 : modèle pédagogique
# Cas d'inspiration : Abu Dhabi GP 2021
# Les paramètres ci-dessous sont hypothétiques et ne sont pas des données FIA.
set.seed(2021)
N <- 10000

# Hypothèses simplifiées
prob_safety_car <- 0.25
safety_car <- rbinom(N, size = 1, prob = prob_safety_car)
tours_restants <- sample(1:10, N, replace = TRUE)

# Gain relatif d'un arrêt : positif = arrêt plus avantageux
# Sous Safety Car, l'arrêt coûte moins de temps ; sans neutralisation, il coûte davantage.
gain_pit <- ifelse(
  safety_car == 1,
  runif(N, min = 12, max = 20),
  -runif(N, min = 16, max = 25)
)
# Effet simplifié des pneus neufs sur les tours restants
benefice_pneus <- tours_restants * runif(N, min = 0.15, max = 0.45)
ecart_temps <- gain_pit + benefice_pneus

# Résumé Monte-Carlo
mean(ecart_temps)
median(ecart_temps)
quantile(ecart_temps, c(0.05, 0.5, 0.95))
mean(ecart_temps > 0) # fréquence où l'arrêt est avantageux
mean(safety_car)

# Sensibilité : faire varier la probabilité de Safety Car
probabilites <- c(0.10, 0.25, 0.40, 0.60)
scenario <- data.frame(prob_SC = probabilites, proba_pit_avantageux = NA)
for (i in seq_along(probabilites)) {
  sc <- rbinom(N, 1, probabilites[i])
  gain <- ifelse(sc == 1, runif(N, 12, 20), -runif(N, 16, 25))
  pneus <- sample(1:10, N, TRUE) * runif(N, 0.15, 0.45)
  scenario$proba_pit_avantageux[i] <- mean(gain + pneus > 0)
}
scenario
