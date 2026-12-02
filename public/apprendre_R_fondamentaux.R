# A35 PROBA LAB — Apprendre R
# Parcours de fondamentaux pour le Master MAIM
# Exécuter progressivement les sections dans RStudio.

# ============================================================
# 1. VARIABLES ET TYPES
# ============================================================
age <- 22
nom <- "MAIM"
inscrit <- TRUE
class(age)
class(nom)
class(inscrit)
print(age)
ls()

# ============================================================
# 2. VECTEURS ET OPERATIONS
# ============================================================
notes <- c(12, 15, 14, 17, 16)
length(notes)
sum(notes)
mean(notes)
min(notes)
max(notes)
notes + 2
notes[1]
notes[2:4]

# ============================================================
# 3. MATRICES ET DATA FRAMES
# ============================================================
M <- matrix(1:6, nrow = 2, ncol = 3)
M
M[1, 2]

etudiants <- data.frame(
  nom = c("Amine", "Sara", "Yassine"),
  note = c(14, 17, 12),
  admis = c(TRUE, TRUE, TRUE)
)
etudiants
etudiants$note
summary(etudiants)

# ============================================================
# 4. CONDITIONS ET BOUCLES
# ============================================================
note <- 14
if (note >= 10) {
  print("Admis")
} else {
  print("Non admis")
}

for (i in 1:5) {
  print(i^2)
}

# Répéter une simulation : 100 moyennes d'échantillons
resultats <- numeric(100)
for (i in 1:100) {
  resultats[i] <- mean(rnorm(50))
}
mean(resultats)

# ============================================================
# 5. FONCTIONS
# ============================================================
statistiques <- function(x) {
  moyenne <- mean(x)
  variance <- var(x)
  return(c(moyenne = moyenne, variance = variance))
}
statistiques(c(4, 7, 8, 10, 11))

# ============================================================
# 6. STATISTIQUES DESCRIPTIVES ET GRAPHIQUES
# ============================================================
set.seed(123) # rendre la simulation reproductible
x <- rnorm(1000, mean = 5, sd = 2)
mean(x)
var(x)  # variance empirique corrigée (dénominateur n - 1)
sd(x)
summary(x)

hist(x, probability = TRUE,
     col = "#F47735",
     main = "Échantillon simulé",
     xlab = "Valeurs")
boxplot(x, horizontal = TRUE,
        col = "#D6B66C",
        main = "Dispersion de l'échantillon")

# ============================================================
# EXERCICES AUTONOMES
# ============================================================
# Exercice 1 : créer un vecteur de 10 notes et calculer sa moyenne.
# Exercice 2 : extraire les notes supérieures ou égales à 10.
# Exercice 3 : créer une fonction qui retourne mean(x), var(x), sd(x).
# Exercice 4 : simuler 500 valeurs d'une loi normale N(0, 1),
#              puis comparer moyenne et variance empiriques à 0 et 1.
