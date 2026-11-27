# A35 PROBA LAB — Prévision météorologique par Monte-Carlo
set.seed(2026)
N <- 20000                 # nombre de scénarios simulés
T_moy <- 22                # température moyenne prévue (°C)
sigma_T <- 3               # incertitude sur la température (°C)
p_pluie <- 0.35            # probabilité de pluie

# Simuler N scénarios météorologiques possibles
temperature <- rnorm(N, mean = T_moy, sd = sigma_T)
pluie <- rbinom(N, size = 1, prob = p_pluie)
# Quantité de pluie : nulle sans pluie, gamma si pluie
quantite <- ifelse(pluie == 1, rgamma(N, shape = 2, scale = 3), 0)

# Résumé probabiliste de la prévision
cat("Température moyenne simulée :", round(mean(temperature), 1), "°C\n")
cat("Intervalle central 90 % :", round(quantile(temperature, .05), 1), "à",
    round(quantile(temperature, .95), 1), "°C\n")
cat("Probabilité empirique de pluie :", round(100*mean(pluie), 1), "%\n")
cat("Pluie moyenne simulée :", round(mean(quantite), 1), "mm\n")
cat("Risque de forte pluie (> 5 mm) :", round(100*mean(quantite > 5), 1), "%\n")

par(mfrow = c(1, 2))
hist(temperature, breaks = 35, col = "grey85",
     main = "Distribution des températures", xlab = "Température (°C)")
barplot(c(100*mean(pluie == 0), 100*mean(pluie == 1)),
        names.arg = c("Pas de pluie", "Pluie"), col = c("#D6B66C", "#4F6D8A"),
        ylab = "Fréquence (%)", main = "Scénarios de précipitations")
par(mfrow = c(1, 1))

# Important : les paramètres d'entrée doivent provenir d'une prévision
# ou de données météorologiques locales. Ceci est une démonstration pédagogique.
