# A35 PROBA LAB — Formula 1 : décision Pit Stop sous incertitude
set.seed(2026)
N <- 10000
p_safety_car <- 0.35
perte_pit_sc <- 12       # secondes
benefice_pneu_tour <- 0.35
safety_car <- rbinom(N, 1, p_safety_car)
tours_restants <- sample(3:10, N, replace=TRUE)
perte_pit_verte <- runif(N, 22, 27)
perte_pit_neutralisee <- runif(N, perte_pit_sc, perte_pit_sc+3)
perte_arret <- ifelse(safety_car==1, perte_pit_neutralisee, perte_pit_verte)
gain_pneus <- benefice_pneu_tour*tours_restants*runif(N, 0.7, 1.3)
trafic <- runif(N, -2.5, 2.5)
ecart <- perte_arret - gain_pneus + trafic
cat("Probabilité que le Pit Stop soit avantageux :", 100*mean(ecart<0), "%\n")
cat("Écart moyen (arrêt - maintien) :", mean(ecart), "secondes\n")
quantile(ecart, c(.05,.5,.95))
hist(ecart, breaks=40, col="#F47735", main="Formula 1 — écart de temps simulé", xlab="Secondes")
# Modèle pédagogique : les paramètres ne sont pas des télémétries officielles.
