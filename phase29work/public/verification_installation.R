# A35 PROBA LAB — Vérification de l'installation R / RStudio
# Exécuter ce script dans RStudio Desktop.

cat("A35 PROBA LAB — Vérification de l'environnement\n")
cat("Version de R :", R.version.string, "\n\n")

# 1. Vérifier les opérations élémentaires
stopifnot(1 + 1 == 2)
stopifnot(sqrt(16) == 4)
cat("Calculs élémentaires : OK\n")

# 2. Générer un échantillon suivant la loi normale N(0, 1)
set.seed(35)
x <- rnorm(1000, mean = 0, sd = 1)

# 3. Calculer les statistiques empiriques
cat("Moyenne empirique :", mean(x), "\n")
cat("Variance empirique :", var(x), "\n")
cat("Écart-type empirique :", sd(x), "\n")

# 4. Représentation graphique
hist(x,
     breaks = 30,
     col = "#F47735",
     border = "white",
     main = "Échantillon simulé — Loi normale N(0, 1)",
     xlab = "Valeurs simulées")

cat("\nInstallation vérifiée : le script s'est exécuté jusqu'au bout.\n")
