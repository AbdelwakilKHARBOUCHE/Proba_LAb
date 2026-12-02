# =====================================================================
#  EXEMPLE D'UTILISATION D'UNE LOI : la loi exponentielle
#
#  Situation : un fabricant vend des batteries dont la durée de vie
#  (en heures) suit une loi exponentielle de moyenne 1000 h :
#        X ~ E(lambda)  avec  lambda = 1/1000   (R : rate = 1/1000)
#  Rappel : E(X) = 1/lambda   et   Var(X) = 1/lambda^2
# =====================================================================

moyenne <- 1000
taux    <- 1 / moyenne          # le paramètre "rate" de R

# ---------------------------------------------------------------------
# 1. CALCULER DES PROBABILITÉS  (fonctions d et p)
# ---------------------------------------------------------------------
cat("P(X > 1500)         =", round(pexp(1500, rate = taux, lower.tail = FALSE), 4), "\n")  # ~ 0.2231
cat("P(X < 500)          =", round(pexp(500, rate = taux), 4), "\n")                       # ~ 0.3935
cat("P(500 < X < 1500)   =", round(pexp(1500, taux) - pexp(500, taux), 4), "\n")           # ~ 0.3834
cat("Densité en x = 1000 =", round(dexp(1000, rate = taux), 6), "\n")

# ---------------------------------------------------------------------
# 2. PRENDRE UNE DÉCISION  (fonction q)
# ---------------------------------------------------------------------
# Durée de garantie : 90 % des batteries doivent dépasser cette durée
garantie <- qexp(0.10, rate = taux)
cat("\nGarantie possible (90 % des batteries la dépassent) :", round(garantie, 1), "h\n")  # ~ 105.4
cat("Durée de vie médiane :", round(qexp(0.5, rate = taux), 1), "h\n")                    # ~ 693.1
# Remarque : la médiane (693 h) est plus petite que la moyenne (1000 h) : loi asymétrique

# ---------------------------------------------------------------------
# 3. PROPRIÉTÉ CARACTÉRISTIQUE : ABSENCE DE MÉMOIRE
#    P(X > 1500 | X > 1000) = P(X > 500)
# ---------------------------------------------------------------------
conditionnelle <- pexp(1500, taux, lower.tail = FALSE) / pexp(1000, taux, lower.tail = FALSE)
cat("\nP(X > 1500 | X > 1000) =", round(conditionnelle, 4), "\n")
cat("P(X > 500)             =", round(pexp(500, taux, lower.tail = FALSE), 4), "  (même valeur)\n")
# Une batterie qui a déjà tenu 1000 h n'est pas "usée" : elle repart comme neuve

# ---------------------------------------------------------------------
# 4. SIMULER  (fonction r)
# ---------------------------------------------------------------------
set.seed(1)
durees <- rexp(10000, rate = taux)
cat("\nMoyenne simulée :", round(mean(durees), 1), "h (théorie : 1000)\n")
cat("Écart-type simulé :", round(sd(durees), 1), "h (théorie : 1000)\n")
cat("Proportion simulée > 1500 h :", mean(durees > 1500), "\n")

# ---------------------------------------------------------------------
# 5. REPRÉSENTER LA LOI
# ---------------------------------------------------------------------
x <- seq(0, 5000, length.out = 500)
par(mfrow = c(1, 2))

# Densité avec la zone P(X > 1500) en rouge
plot(x, dexp(x, taux), type = "l", lwd = 3, col = "steelblue",
     main = "Densité E(1/1000)", xlab = "Durée de vie (h)", ylab = "f(x)")
zone <- x >= 1500
polygon(c(1500, x[zone], 5000), c(0, dexp(x[zone], taux), 0),
        col = adjustcolor("red", 0.4), border = NA)
legend("topright", bty = "n", fill = adjustcolor("red", 0.4), legend = "P(X > 1500)")

# Histogramme de la simulation + densité théorique
hist(durees[durees < 5000], breaks = 40, freq = FALSE, col = "lightgray", border = "white",
     main = "Simulation de 10 000 batteries", xlab = "Durée de vie (h)")
lines(x, dexp(x, taux), col = "red", lwd = 2)
par(mfrow = c(1, 1))

# ---------------------------------------------------------------------
# 6. À PARTIR DE DONNÉES : ESTIMER LE PARAMÈTRE
# ---------------------------------------------------------------------
# On teste 40 batteries d'un nouveau lot (ici simulées avec une vraie moyenne de 900 h)
lot <- rexp(40, rate = 1 / 900)
n   <- length(lot)

# Estimateur du maximum de vraisemblance : lambda = 1 / moyenne empirique
cat("\nMoyenne observée :", round(mean(lot), 1), "h\n")
cat("Taux estimé (lambda) :", round(1 / mean(lot), 6), "\n")

# Intervalle de confiance exact à 95 % pour la durée de vie moyenne
# (basé sur : 2 * n * moyenne / theta  suit un khi-deux à 2n degrés de liberté)
ic <- 2 * n * mean(lot) / qchisq(c(0.975, 0.025), df = 2 * n)
cat("IC à 95 % de la durée moyenne : [", round(ic[1], 1), ";", round(ic[2], 1), "] h\n")

# Le lot est-il compatible avec la loi annoncée E(1/1000) ?
print(ks.test(lot, "pexp", rate = taux))
# Si la p-value est < 0.05, on rejette l'hypothèse « durée de vie ~ E(1/1000) »
