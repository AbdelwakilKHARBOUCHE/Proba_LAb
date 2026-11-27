# =====================================================================
#  EXEMPLE D'UTILISATION D'UNE LOI : la loi normale
#
#  Situation : une usine remplit des sachets de sucre de 500 g.
#  Le poids d'un sachet suit une loi normale de moyenne 500 g
#  et d'écart-type 8 g :   X ~ N(500, 8^2)
#  Un sachet est NON CONFORME s'il pèse moins de 490 g.
# =====================================================================

mu    <- 500    # poids moyen (g)
sigma <- 8      # écart-type (g)

# ---------------------------------------------------------------------
# 1. CALCULER DES PROBABILITÉS  (fonctions d et p)
# ---------------------------------------------------------------------
# Probabilité qu'un sachet soit non conforme : P(X < 490)
p_nc <- pnorm(490, mean = mu, sd = sigma)
cat("P(X < 490)        =", round(p_nc, 4), "\n")                 # ~ 0.1056

# Probabilité qu'un sachet pèse entre 495 g et 505 g
p_ok <- pnorm(505, mu, sigma) - pnorm(495, mu, sigma)
cat("P(495 < X < 505)  =", round(p_ok, 4), "\n")                 # ~ 0.4680

# Probabilité qu'un sachet pèse plus de 510 g
cat("P(X > 510)        =", round(pnorm(510, mu, sigma, lower.tail = FALSE), 4), "\n")

# ---------------------------------------------------------------------
# 2. PRENDRE UNE DÉCISION  (fonction q)
# ---------------------------------------------------------------------
# Quel poids minimal garantit que 95 % des sachets sont au-dessus ?
seuil <- qnorm(0.05, mean = mu, sd = sigma)
cat("95 % des sachets pèsent plus de", round(seuil, 1), "g\n")   # ~ 486.8

# Sur une production de 5000 sachets, combien seront non conformes ?
cat("Sachets non conformes attendus :", round(5000 * p_nc), "\n")

# ---------------------------------------------------------------------
# 3. SIMULER LA PRODUCTION  (fonction r)
# ---------------------------------------------------------------------
set.seed(1)
sachets <- rnorm(10000, mean = mu, sd = sigma)

cat("\nProportion simulée de sachets < 490 g :", mean(sachets < 490), "\n")
cat("Moyenne simulée :", round(mean(sachets), 2), "| écart-type simulé :", round(sd(sachets), 2), "\n")

# ---------------------------------------------------------------------
# 4. REPRÉSENTER LA LOI
# ---------------------------------------------------------------------
x <- seq(470, 530, length.out = 500)

hist(sachets, breaks = 40, freq = FALSE, col = "lightgray", border = "white",
     main = "Poids des sachets : simulation et loi normale N(500, 8^2)",
     xlab = "Poids (g)")
lines(x, dnorm(x, mu, sigma), col = "steelblue", lwd = 3)

# Zone des sachets non conformes (poids < 490 g)
zone <- x <= 490
polygon(c(x[zone], 490, x[1]), c(dnorm(x[zone], mu, sigma), 0, 0),
        col = adjustcolor("red", 0.4), border = NA)
abline(v = mu, lty = 2)
legend("topright", bty = "n",
       legend = c("Densité normale", "Non conformes (< 490 g)"),
       col = c("steelblue", adjustcolor("red", 0.4)), lwd = c(3, 10))

# ---------------------------------------------------------------------
# 5. À PARTIR D'UN ÉCHANTILLON : ESTIMER ET TESTER
# ---------------------------------------------------------------------
# On pèse 30 sachets dans l'atelier
echantillon <- rnorm(30, mean = 497, sd = 8)     # (production légèrement déréglée)

# Les poids sont-ils compatibles avec une loi normale ?
print(shapiro.test(echantillon))

# La moyenne de la production est-elle bien de 500 g ?
print(t.test(echantillon, mu = 500))
# Si la p-value est < 0.05, on rejette l'hypothèse « moyenne = 500 g »
