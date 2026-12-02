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
