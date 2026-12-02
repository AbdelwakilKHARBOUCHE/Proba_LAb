# =====================================================================
#  EXTENSIONS de l'exemple 1.3 (cours Monte-Carlo)
#       I = integrale de 0 a 1 de cos(x^3) * exp(-x) dx
#
#  Idee : puisque plusieurs estimateurs sont possibles, peut-on en
#  construire de MEILLEURS (meme esperance, variance plus faible) ?
#
#  Methodes comparees (toutes sans biais) :
#   1. Uniforme (cours)                 : mean( f(U) )
#   2. Exponentielle (cours)            : mean( cos(X^3) * 1_[0,1](X) )
#   3. Variables antitetiques           : mean( (f(U) + f(1-U)) / 2 )
#   4. Variable de controle             : g(U) = exp(-U), E[g] = 1 - exp(-1)
#   5. Echantillonnage preferentiel     : on tire X dans [0,1] avec la
#                                         densite q(x) = exp(-x)/(1-exp(-1))
# =====================================================================

set.seed(2026)

f <- function(x) cos(x^3) * exp(-x)
I_vraie <- integrate(f, 0, 1)$value
z <- qnorm(0.975)
cat("Valeur de reference I =", I_vraie, "\n\n")

# ---------------------------------------------------------------------
# 1. Les cinq estimateurs sur UN meme budget : n evaluations de f
# ---------------------------------------------------------------------
n <- 10000

# (1) Uniforme
U  <- runif(n)
Y1 <- f(U)

# (2) Exponentielle
X  <- rexp(n, rate = 1)
Y2 <- cos(X^3) * (X <= 1)

# (3) Antitetiques : n/2 paires (U, 1-U) => n evaluations de f au total
#     (f est monotone sur [0,1], donc f(U) et f(1-U) sont negativement correles)
U3 <- runif(n / 2)
Y3 <- (f(U3) + f(1 - U3)) / 2

# (4) Variable de controle : g(U) = exp(-U), dont on connait l'esperance
g    <- exp(-U)
Eg   <- 1 - exp(-1)
cc   <- cov(Y1, g) / var(g)           # coefficient optimal estime
Y4   <- Y1 - cc * (g - Eg)
cat("Correlation entre f(U) et g(U) :", round(cor(Y1, g), 4), "\n")

# (5) Echantillonnage preferentiel : X ~ densite q sur [0,1]
#     I = E_q[ f(X)/q(X) ] = E_q[ cos(X^3) * (1 - exp(-1)) ]
V  <- runif(n)
X5 <- -log(1 - V * (1 - exp(-1)))     # inverse de la fonction de repartition de q
Y5 <- cos(X5^3) * (1 - exp(-1))

resume <- function(Y, nom) {
  m <- mean(Y); v <- var(Y) / length(Y)
  data.frame(Methode = nom, Estimation = m, Erreur_abs = abs(m - I_vraie),
             Var_estim = v, IC95_demi_largeur = z * sqrt(v))
}

tab <- rbind(
  resume(Y1, "1. Uniforme (cours)"),
  resume(Y2, "2. Exponentielle (cours)"),
  resume(Y3, "3. Antitetiques"),
  resume(Y4, "4. Variable de controle"),
  resume(Y5, "5. Echantillonnage preferentiel")
)
tab$Gain_vs_uniforme <- tab$Var_estim[1] / tab$Var_estim   # >1 = meilleur que l'uniforme
print(tab, digits = 4, row.names = FALSE)

# ---------------------------------------------------------------------
# 2. Repetitions : distribution des estimateurs (n = 1000, M = 1000 fois)
# ---------------------------------------------------------------------
une_experience <- function(n) {
  u  <- runif(n);  y1 <- f(u)
  x  <- rexp(n);   y2 <- cos(x^3) * (x <= 1)
  u3 <- runif(n / 2); y3 <- (f(u3) + f(1 - u3)) / 2
  gg <- exp(-u);   y4 <- y1 - (cov(y1, gg) / var(gg)) * (gg - (1 - exp(-1)))
  v  <- runif(n);  x5 <- -log(1 - v * (1 - exp(-1))); y5 <- cos(x5^3) * (1 - exp(-1))
  c(mean(y1), mean(y2), mean(y3), mean(y4), mean(y5))
}

M <- 1000
mat <- replicate(M, une_experience(1000))
rownames(mat) <- c("Uniforme", "Expon.", "Antitet.", "V. controle", "Echant. pref.")

cat("\n--- Sur", M, "repetitions (n = 1000) ---\n")
print(data.frame(Moyenne  = rowMeans(mat),
                 Variance = apply(mat, 1, var)), digits = 4)

boxplot(t(mat), col = c("lightblue", "salmon", "lightgreen", "khaki", "plum"),
        main = "Dispersion des 5 estimateurs (n = 1000, 1000 repetitions)",
        ylab = "estimation de I", las = 1)
abline(h = I_vraie, lty = 2, lwd = 2)

# ---------------------------------------------------------------------
# 3. Vitesse de convergence : l'erreur decroit en 1/sqrt(n)
# ---------------------------------------------------------------------
ns <- c(100, 300, 1000, 3000, 10000)
M2 <- 300
rmse <- sapply(ns, function(nn) {
  e1 <- replicate(M2, mean(f(runif(nn))))
  e2 <- replicate(M2, { x <- rexp(nn); mean(cos(x^3) * (x <= 1)) })
  c(sqrt(mean((e1 - I_vraie)^2)), sqrt(mean((e2 - I_vraie)^2)))
})

matplot(ns, t(rmse), log = "xy", type = "b", pch = 19, lty = 1, lwd = 2,
        col = c("blue", "red"), xlab = "n (echelle log)", ylab = "erreur quadratique moyenne (echelle log)",
        main = "Vitesse de convergence de Monte-Carlo")
lines(ns, rmse[1, 1] * sqrt(ns[1] / ns), lty = 2)
legend("topright", bty = "n", lwd = 2, lty = c(1, 1, 2), col = c("blue", "red", "black"),
       legend = c("Uniforme", "Exponentielle", "Pente -1/2 (theorie)"))

pente <- coef(lm(log(rmse[1, ]) ~ log(ns)))[2]
cat("\nPente estimee (uniforme) :", round(pente, 3), " (theorie : -0.5)\n")

# ---------------------------------------------------------------------
# 4. Couverture des intervalles de confiance a 95 %
#    Sur 2000 experiences, quelle proportion d'IC contient vraiment I ?
# ---------------------------------------------------------------------
couverture <- function(gen, M = 2000, nn = 500) {
  mean(replicate(M, {
    y <- gen(nn)
    abs(mean(y) - I_vraie) <= z * sd(y) / sqrt(nn)
  }))
}
gen1 <- function(nn) f(runif(nn))
gen2 <- function(nn) { x <- rexp(nn); cos(x^3) * (x <= 1) }

cat("\nCouverture de l'IC a 95 % (theorie : 0.95)\n")
cat("  Uniforme      :", couverture(gen1), "\n")
cat("  Exponentielle :", couverture(gen2), "\n")

# ---------------------------------------------------------------------
# 5. Taille d'echantillon necessaire pour une precision eps
# ---------------------------------------------------------------------
eps <- 0.001
besoin <- ceiling(z^2 * c(Uniforme = var(Y1), Exponentielle = var(Y2),
                          Antitetiques = 2 * var(Y3),   # 1 paire = 2 evaluations de f
                          Controle = var(Y4), Preferentiel = var(Y5)) / eps^2)
cat("\nNombre d'evaluations de f pour une precision de", eps, "(IC 95 %) :\n")
print(besoin)
