# TP 06 — Application Monte-Carlo a un scenario meteorologique
# Modele synthetique pedagogique : ce n'est PAS une prevision operationnelle.
set.seed(35)
B <- 20000; J <- 30
mu_T <- 22; sigma_T <- 4; p_R <- 0.25

# Exercice 1 — Matrices B x J
T <- matrix(rnorm(B * J, mean = mu_T, sd = sigma_T), nrow = B, ncol = J)
R <- matrix(rbinom(B * J, size = 1, prob = p_R), nrow = B, ncol = J)

# Exercice 2 — Evenements
A <- apply(T, 1, max) > 30
jours_pluvieux <- rowSums(R)
B_event <- jours_pluvieux >= 8
precipitations_mm <- 10 * jours_pluvieux
C <- precipitations_mm >= 80

estimer <- function(indicateur, B) {
  p_hat <- mean(indicateur)
  se <- sqrt(p_hat * (1 - p_hat) / B)
  c(probabilite = p_hat, erreur_type = se,
    IC_bas = max(0, p_hat - 1.96 * se),
    IC_haut = min(1, p_hat + 1.96 * se))
}
rbind(A_chaleur = estimer(A, B),
      B_au_moins_8_jours_pluie = estimer(B_event, B),
      C_cumul_au_moins_80mm = estimer(C, B))

# Exercice 3 — Comparaison theorique
P_A_theorique <- 1 - pnorm(30, mean = mu_T, sd = sigma_T)^J
# P(max T_j > 30) = 1 - P(T_1<=30,...,T_J<=30)
P_B_theorique <- 1 - pbinom(7, size = J, prob = p_R)
c(P_A_simulee = mean(A), P_A_theorique = P_A_theorique,
  P_B_simulee = mean(B_event), P_B_theorique = P_B_theorique)

# Exercice 4 — Sensibilite a p_R
pR_values <- seq(0.05, 0.50, by = 0.01)
proba_pluie <- 1 - pbinom(7, size = 30, prob = pR_values)
plot(pR_values, proba_pluie, type = "l", lwd = 2,
     xlab = "Probabilite journaliere de pluie p_R",
     ylab = "P(Bin(30,p_R) >= 8)")

# Sensibilite a la temperature : P(max T_j > 30)
mu_values <- seq(15, 30, length.out = 100)
proba_chaleur <- 1 - pnorm(30, mean = mu_values, sd = sigma_T)^J
plot(mu_values, proba_chaleur, type = "l", lwd = 2,
     xlab = "Temperature moyenne mu_T", ylab = "P(max T_j > 30)")

# Exercice 5 — Limites : independance, saisonnalite, intensite fixe
# Ici chaque jour pluvieux vaut 10 mm et les jours sont independants.
