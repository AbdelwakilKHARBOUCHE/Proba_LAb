# A35 PROBA LAB — Prévision météorologique par Monte-Carlo
set.seed(2026)
N <- 20000
T_moy <- 22       # température centrale hypothétique (°C)
sigma_T <- 3      # incertitude (écart-type)
p_pluie <- 0.35   # probabilité initiale de pluie
temperature <- rnorm(N, mean=T_moy, sd=sigma_T)
pluie <- rbinom(N, size=1, prob=p_pluie)
quantite <- ifelse(pluie==1, rgamma(N, shape=2, scale=3), 0)
cat("Température moyenne :", mean(temperature), "°C\n")
cat("Intervalle central 90 % :", quantile(temperature,c(.05,.95)), "°C\n")
cat("Probabilité empirique de pluie :", mean(pluie), "\n")
cat("Précipitations moyennes :", mean(quantite), "mm\n")
cat("Risque de pluie > 5 mm :", mean(quantite>5), "\n")
par(mfrow=c(1,2))
hist(temperature, breaks=35, col="grey85", main="Températures simulées", xlab="°C")
barplot(100*table(factor(pluie,levels=0:1))/N, names.arg=c("Pas de pluie","Pluie"), col=c("#D6B66C","#4F6D8A"), ylab="Fréquence (%)")
par(mfrow=c(1,1))
# Démonstration pédagogique uniquement : pas de données météo réelles.
