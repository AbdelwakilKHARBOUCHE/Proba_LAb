# A35 PROBA LAB — Aéroport : file M/M/c
set.seed(2026)
lambda <- 18  # arrivées de passagers par minute
mu <- 12      # capacité de service par guichet et par minute
c <- 2        # nombre de guichets
N <- 3000     # nombre de passagers simulés
if (lambda >= c*mu) stop("File instable : lambda doit être inférieur à c*mu")
arrivees <- cumsum(rexp(N, rate=lambda))
durees_service <- rexp(N, rate=mu)
guichets_libres <- rep(0, c)
attente <- numeric(N)
for (i in seq_len(N)) {
  j <- which.min(guichets_libres)
  debut_service <- max(arrivees[i], guichets_libres[j])
  attente[i] <- debut_service - arrivees[i]
  guichets_libres[j] <- debut_service + durees_service[i]
}
cat("Taux d'occupation rho :", lambda/(c*mu), "\n")
cat("Attente moyenne (minutes) :", mean(attente), "\n")
cat("Probabilité d'attendre :", mean(attente > 0), "\n")
hist(attente, breaks=40, col="#F47735", main="Temps d'attente à l'aéroport", xlab="Minutes")
