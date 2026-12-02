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
