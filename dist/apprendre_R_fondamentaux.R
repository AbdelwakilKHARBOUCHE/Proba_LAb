# A35 PROBA LAB — Cours complet : Les bases de R
# Scripts pédagogiques à exécuter dans RStudio


# Variables & types [Débutant]
# Affectation
age <- 22
nom <- "MAIM"
inscrit <- TRUE

# Vérifier les types
class(age)
class(nom)
class(inscrit)

# Afficher les objets
print(age)
ls()


# Vecteurs & opérations [Débutant]
notes <- c(12, 15, 14, 17, 16)

length(notes)
sum(notes)
mean(notes)
min(notes)
max(notes)
notes + 2
notes[1]       # premier élément
notes[2:4]     # éléments 2 à 4


# Matrices & data frames [Intermédiaire]
# Matrice 2 x 3
M <- matrix(1:6, nrow = 2, ncol = 3)
M
M[1, 2]

# Tableau de données
etudiants <- data.frame(
  nom = c("Amine", "Sara", "Yassine"),
  note = c(14, 17, 12),
  admis = c(TRUE, TRUE, TRUE)
)
etudiants
etudiants$note
summary(etudiants)


# Conditions & boucles [Intermédiaire]
note <- 14
if (note >= 10) {
  print("Admis")
} else {
  print("Non admis")
}

# Boucle for
for (i in 1:5) {
  print(i^2)
}

# Répéter une simulation
resultats <- numeric(100)
for (i in 1:100) {
  resultats[i] <- mean(rnorm(50))
}


# Fonctions [Intermédiaire]
statistiques <- function(x) {
  moyenne <- mean(x)
  variance <- var(x)
  return(c(moyenne = moyenne, variance = variance))
}

echantillon <- c(4, 7, 8, 10, 11)
statistiques(echantillon)


# Statistiques descriptives & graphiques [Pour les probabilités]
set.seed(123)
x <- rnorm(1000, mean = 5, sd = 2)

mean(x)
var(x)
sd(x)
summary(x)

hist(x, probability = TRUE,
     col = "#F47735",
     main = "Échantillon simulé",
     xlab = "Valeurs")
boxplot(x, horizontal = TRUE,
        col = "#D6B66C")


# Opérateurs & indexation [Débutant]
x <- c(4, 8, 12, 16, 20)
x[x >= 10]
x[x %% 2 == 0]

a <- 8
b <- 12
a < b
(a > 5) & (b < 20)
1:10
seq(from = 0, to = 1, by = 0.1)


# Listes & tableaux (arrays) [Intermédiaire]
etude <- list(nom = "MAIM", notes = c(14, 16, 12), valide = TRUE)
etude$nom
etude[[2]]

A <- array(1:24, dim = c(3, 4, 2))
A[1, 2, 1]
dim(A)
str(etude)


# Facteurs & variables qualitatives [Intermédiaire]
filiere <- factor(c("MAIM", "MAIM", "DATA", "IA", "DATA"))
levels(filiere)
table(filiere)

niveau <- factor(c("Faible", "Élevé", "Moyen"),
  levels = c("Faible", "Moyen", "Élevé"),
  ordered = TRUE)
niveau
summary(niveau)


# Data frames : filtrer & transformer [Intermédiaire]
etudiants <- data.frame(
 nom = c("Amine", "Sara", "Yassine", "Nora"),
 note = c(12, 17, 9, 15),
 absences = c(2, 0, 5, 1)
)
etudiants[etudiants$note >= 10, ]
subset(etudiants, note >= 10 & absences <= 2)
etudiants$moyenne <- etudiants$note
etudiants$mention <- ifelse(etudiants$note >= 16, "Très bien", "Autre")
summary(etudiants)


# Importer & exporter des données [Intermédiaire]
# Définir ou vérifier le dossier de travail
getwd()
# setwd("C:/MonDossier/Projet")

# Importer un CSV
donnees <- read.csv("donnees.csv", header = TRUE)
head(donnees)
str(donnees)

# Exporter un tableau
write.csv(donnees, "resultats.csv", row.names = FALSE)


# Statistiques descriptives approfondies [Probabilités & statistiques]
set.seed(35)
x <- c(rnorm(95, 12, 2), 35, 38, 42, 45, 50)
mean(x)
median(x)
var(x)
sd(x)
quantile(x, probs = c(0, .25, .5, .75, 1))
IQR(x)
range(x)
summary(x)


# Graphiques statistiques [Visualisation]
set.seed(123)
x <- rnorm(500, 10, 2)
y <- 2 * x + rnorm(500, 0, 3)
par(mfrow = c(1, 3))
hist(x, col = "#F47735", main = "Distribution", xlab = "x")
boxplot(x, col = "#D6B66C", main = "Dispersion")
plot(x, y, pch = 19, col = "#344B78", main = "Relation x-y")
par(mfrow = c(1, 1))


# Probabilités : les familles d/p/q/r [Probabilités]
# Loi binomiale B(10, 0.3)
dbinom(3, size = 10, prob = 0.3)
pbinom(3, size = 10, prob = 0.3)
qbinom(0.95, size = 10, prob = 0.3)
rbinom(10, size = 10, prob = 0.3)

# Loi normale N(0, 1)
dnorm(1)
pnorm(1)
qnorm(0.95)
rnorm(10)


# Simulation & reproductibilité [Probabilités]
set.seed(2026)
N <- c(10, 100, 1000, 10000)
for (n in N) {
  x <- rexp(n, rate = 2)
  cat("n =", n, "moyenne =", mean(x), "\
")
}
# La moyenne théorique vaut 1 / rate = 0.5


# Monte-Carlo : estimer une intégrale [Approfondissement]
set.seed(123)
f <- function(x) exp(-x^2)
a <- 0
b <- 1
n <- 100000
U <- runif(n, min = a, max = b)
estimation <- (b - a) * mean(f(U))
erreur_type <- (b - a) * sd(f(U)) / sqrt(n)
estimation
erreur_type
# Référence numérique : integrate(f, a, b)


# Packages & aide intégrée [Autonomie]
# À exécuter une seule fois pour installer
install.packages("ggplot2")

# À chaque nouvelle session
library(ggplot2)

# Documentation
?mean
help.search("normal distribution")
example(hist)


# Valeurs manquantes & nettoyage [Intermédiaire]
notes <- c(12, 15, NA, 18, 14, NA)
is.na(notes)
sum(is.na(notes))
mean(notes)
mean(notes, na.rm = TRUE)
notes_nettoyees <- na.omit(notes)
summary(notes_nettoyees)


# Chaînes de caractères & dates [Intermédiaire]
prenoms <- c("Amine", "Sara", "Yassine")
paste("Étudiant", prenoms)
nchar(prenoms)
substr(prenoms, 1, 2)

dates <- as.Date(c("2026-11-01", "2026-11-26"))
dates
difftime(dates[2], dates[1], units = "days")


# Famille apply & programmation vectorisée [Approfondissement]
M <- matrix(1:12, nrow = 3, ncol = 4)
M
apply(M, 1, mean) # moyenne par ligne
apply(M, 2, sum)  # somme par colonne

listes <- list(a = 1:5, b = 6:10, c = 11:15)
lapply(listes, mean)
sapply(listes, sum)
