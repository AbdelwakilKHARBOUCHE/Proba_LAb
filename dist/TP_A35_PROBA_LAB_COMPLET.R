# TP 01 — Prise en main de R et RStudio

# Exercice 1 — Vecteurs et statistiques
x <- c(4, 7, 9, 12, 15, 16, 11, 14)
length(x); min(x); max(x); sum(x)
mean(x); median(x); var(x); sd(x)
x_carres <- x^2
x_carres

# Exercice 2 — Matrices
A <- matrix(1:12, nrow = 3, ncol = 4)
A[1, ]       # première ligne
A[, 3]       # troisième colonne
t(A)         # transposée
rowSums(A)   # sommes par ligne
colSums(A)   # sommes par colonne

# Exercice 3 — Data frame
etudiants <- data.frame(
  nom = c("Amine", "Sara", "Yassine", "Meryem"),
  note = c(14, 16, 11, 17),
  absences = c(1, 0, 3, 0)
)
etudiants[etudiants$note >= 12, ]
mean(etudiants$note[etudiants$note >= 12])

# Exercice 4 — Conditions, boucles et fonctions
notes <- c(8, 12, 15, 9, 17)
for (note in notes) {
  if (note >= 10) cat(note, ": Admis\
")
  else cat(note, ": Non admis\
")
}
resume <- function(x) {
  c(moyenne = mean(x), ecart_type = sd(x))
}
resume(notes)
resume(5) # sd() renvoie NA pour un vecteur de longueur 1

# Exercice 5 — Graphique
set.seed(35)
z <- rnorm(1000, mean = 10, sd = 2)
hist(z, probability = TRUE, main = "Echantillon normal", xlab = "z")
curve(dnorm(x, mean = 10, sd = 2), add = TRUE, lwd = 2, col = "darkorange")


# TP 02 — Manipulation des lois de probabilité

# Exercice 1 — Fonctions d, p, q, r : loi binomiale
dbinom(4, size = 12, prob = 0.3)
pbinom(4, size = 12, prob = 0.3)
qbinom(0.95, size = 12, prob = 0.3)
set.seed(35)
x <- rbinom(1000, size = 12, prob = 0.3)
mean(x); var(x)
12 * 0.3; 12 * 0.3 * (1 - 0.3)
hist(x, breaks = -0.5:12.5, main = "Binomiale B(12, 0.3)")

# Exercice 2 — Lois discrètes
# Poisson(lambda = 3.5)
dpois(2, lambda = 3.5); ppois(2, lambda = 3.5)
qpois(0.95, lambda = 3.5); rpois(10, lambda = 3.5)
# Geometrique : nombre d'echecs avant le premier succes
dgeom(2, prob = 0.25); pgeom(2, prob = 0.25)
qgeom(0.95, prob = 0.25); rgeom(10, prob = 0.25)
# Binomiale negative : nombre d'echecs avant 4 succes
dnbinom(3, size = 4, prob = 0.4)
pnbinom(3, size = 4, prob = 0.4)
qnbinom(0.95, size = 4, prob = 0.4)
rnbinom(10, size = 4, prob = 0.4)
# Hypergeometrique : m succes, n echecs, tirage k
dhyper(4, m = 20, n = 30, k = 10)
phyper(4, m = 20, n = 30, k = 10)
qhyper(0.95, m = 20, n = 30, k = 10)
rhyper(10, m = 20, n = 30, k = 10)

# Exercice 3 — Exemple continu : normale N(2, 3^2)
dnorm(1, mean = 2, sd = 3)
pnorm(2, mean = 2, sd = 3) - pnorm(-1, mean = 2, sd = 3)
qnorm(0.95, mean = 2, sd = 3)
set.seed(35)
x <- rnorm(2000, mean = 2, sd = 3)
hist(x, probability = TRUE)
curve(dnorm(x, mean = 2, sd = 3), add = TRUE)

# Exercice 4 — Exact contre empirique
a <- -1; b <- 2
prob_exacte <- pnorm(b, 2, 3) - pnorm(a, 2, 3)
prob_empirique <- mean(x >= a & x <= b)
c(exacte = prob_exacte, empirique = prob_empirique)


# TP 03 — Simulation et estimation statistique
set.seed(35)

# Exercice 1 — Estimation
x <- rnorm(1000, mean = 5, sd = 2)
mean(x); var(x); sd(x)
c(moyenne_theorique = 5, variance_theorique = 4, ecart_type_theorique = 2)

# Exercice 2 — Loi des grands nombres
x <- rnorm(5000, 5, 2)
M_n <- cumsum(x) / seq_along(x)
plot(M_n, type = "l", xlab = "n", ylab = "Moyenne cumulee")
abline(h = 5, col = "red", lwd = 2)

# Exercice 3 — Theoreme central limite
M <- 5000; n <- 40
moyennes <- replicate(M, mean(rnorm(n, 5, 2)))
hist(moyennes, probability = TRUE, breaks = 35,
     main = "Distribution des moyennes", xlab = "Moyenne")
curve(dnorm(x, mean = 5, sd = 2 / sqrt(40)),
      add = TRUE, col = "red", lwd = 2)

# Exercice 4 — Biais, variance et MSE
tailles <- c(30, 100, 500, 2000, 10000)
M <- 1000
resultats <- do.call(rbind, lapply(tailles, function(n) {
  estimations <- replicate(M, mean(rnorm(n, 5, 2)))
  biais <- mean(estimations) - 5
  variance <- var(estimations)
  mse <- mean((estimations - 5)^2)
  data.frame(n = n, biais = biais, variance = variance,
             MSE = mse, MSE_theorique = 4 / n)
}))
print(resultats)
matplot(resultats$n, resultats[, c("MSE", "MSE_theorique")],
        log = "xy", type = "b", lty = 1, pch = 1:2,
        xlab = "Taille n", ylab = "MSE")
legend("topright", c("MSE simulee", "4/n"), pch = 1:2, lty = 1)


# TP 04 — Methodes de Monte-Carlo
set.seed(35)

# Exercice 1 — Approximation de pi
N <- 10000
u <- runif(N, -1, 1)
v <- runif(N, -1, 1)
dans_disque <- (u^2 + v^2 <= 1)
pi_estime <- 4 * mean(dans_disque)
pi_estime
# Nuage de points : disque inscrit dans le carre
plot(u, v, pch = 16, cex = 0.35,
     col = ifelse(dans_disque, "steelblue", "orange"),
     asp = 1, xlab = "U", ylab = "V")

# Comparaison pour plusieurs tailles
taille <- c(100, 500, 1000, 5000, 10000, 50000)
estimations_pi <- sapply(taille, function(n) {
  4 * mean(runif(n, -1, 1)^2 + runif(n, -1, 1)^2 <= 1)
})
data.frame(N = taille, estimation = estimations_pi,
           erreur_absolue = abs(estimations_pi - pi))

# Exercice 2 — Integration de exp(-x^2) sur [0,1]
f <- function(x) exp(-x^2)
set.seed(35)
N <- 100000
u <- runif(N)
Y <- f(u)
I_estime <- mean(Y)
erreur_type <- sd(Y) / sqrt(N)
IC95 <- I_estime + c(-1, 1) * qnorm(0.975) * erreur_type
c(estimation = I_estime, erreur_type = erreur_type,
  IC_bas = IC95[1], IC_haut = IC95[2])
integrate(f, 0, 1)$value

# Exercice 3 — Convergence et RMSE
set.seed(35)
N_values <- c(100, 500, 1000, 5000, 10000, 50000)
B <- 100
reference <- integrate(f, 0, 1)$value
rmse <- sapply(N_values, function(n) {
  estimates <- replicate(B, mean(f(runif(n))))
  sqrt(mean((estimates - reference)^2))
})
plot(N_values, rmse, log = "xy", type = "b",
     xlab = "N", ylab = "RMSE", main = "Convergence Monte-Carlo")


# TP 05 — Marche aleatoire simple sur Z
set.seed(35)

# Exercice 1 — Une trajectoire
n <- 1000
increments <- sample(c(-1, 1), n, replace = TRUE, prob = c(0.5, 0.5))
S <- c(0, cumsum(increments))
plot(0:n, S, type = "l", xlab = "Temps n", ylab = "Position S_n",
     main = "Une marche aleatoire symetrique")
abline(h = 0, lty = 2)

# Exercice 2 — Vingt trajectoires
mat <- replicate(20, c(0, cumsum(sample(c(-1, 1), n, replace = TRUE))))
matplot(0:n, mat, type = "l", lty = 1, col = rainbow(20),
        xlab = "Temps", ylab = "Position", main = "20 trajectoires")

# Exercice 3 — Distribution des positions finales
B <- 10000; n <- 500
positions <- replicate(B, sum(sample(c(-1, 1), n, replace = TRUE)))
c(moyenne_empirique = mean(positions),
  variance_empirique = var(positions),
  moyenne_theorique = 0, variance_theorique = n)

# Exercice 4 — Histogramme et approximation normale
hist(positions, probability = TRUE, breaks = 35,
     main = "Positions finales", xlab = "S_n")
xx <- seq(min(positions), max(positions), length.out = 500)
lines(xx, dnorm(xx, mean = 0, sd = sqrt(n)), col = "red", lwd = 2)
# Les positions accessibles ont la parite de n (ici des entiers pairs).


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
