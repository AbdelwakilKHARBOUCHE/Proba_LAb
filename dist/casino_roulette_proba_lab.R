# A35 PROBA LAB — Casino : roulette européenne
set.seed(2026)
n_joueurs <- 1000
n_parties <- 100
capital_initial <- 100
mise <- 1
# 18 cases rouges sur 37 ; noir et zéro font perdre le pari rouge.
resultats <- matrix(sample(c(1, -1), n_joueurs*n_parties, replace=TRUE, prob=c(18/37, 19/37)), nrow=n_joueurs)
capital_final <- capital_initial + rowSums(resultats)*mise
cat("Capital final moyen :", mean(capital_final), "\n")
cat("Probabilité de finir gagnant :", mean(capital_final > capital_initial), "\n")
cat("Espérance théorique par mise :", -mise/37, "\n")
hist(capital_final, breaks=35, col="#F47735", main="Capital final — roulette européenne", xlab="Capital")
abline(v=capital_initial, col="navy", lwd=2, lty=2)
