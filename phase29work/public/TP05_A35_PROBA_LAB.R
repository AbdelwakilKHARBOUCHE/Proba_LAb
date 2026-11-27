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
