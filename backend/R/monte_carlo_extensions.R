# A35 PROBA LAB — Phase 07 : Monte-Carlo
# Integral I = integral_0^1 cos(x^3) exp(-x) dx
# Five unbiased estimators and a comparison of their empirical precision.

set.seed(123)

f <- function(x) cos(x^3) * exp(-x)
I_ref <- integrate(f, lower = 0, upper = 1)$value
cat("Valeur de reference :", I_ref, "\n")

C <- 1 - exp(-1)

# 1. Echantillonnage uniforme
estimate_uniform <- function(n) {
  U <- runif(n)
  mean(f(U))
}

# 2. Echantillonnage exponentiel X ~ Exp(1)
estimate_exponential <- function(n) {
  X <- rexp(n, rate = 1)
  mean(cos(X^3) * as.numeric(X <= 1))
}

# 3. Variables antithetiques
estimate_antithetic <- function(n) {
  U <- runif(n)
  mean((f(U) + f(1 - U)) / 2)
}

# 4. Variable de controle g(U) = exp(-U), E[g(U)] = 1 - exp(-1)
estimate_control <- function(n) {
  U <- runif(n)
  Y <- f(U)
  G <- exp(-U)
  beta <- cov(Y, G) / var(G)
  mean(Y) - beta * (mean(G) - C)
}

# 5. Echantillonnage preferentiel avec q(x) = exp(-x)/C sur [0,1]
estimate_importance <- function(n) {
  U <- runif(n)
  X <- -log(1 - U * C)
  mean(C * cos(X^3))
}

methods <- list(
  Uniforme = estimate_uniform,
  Exponentielle = estimate_exponential,
  Antithetique = estimate_antithetic,
  Variable_controle = estimate_control,
  Importance = estimate_importance
)

# A. Une estimation par methode, avec le meme budget
n <- 10000
estimations <- sapply(methods, function(fun) fun(n))
comparaison <- data.frame(
  methode = names(estimations),
  estimation = as.numeric(estimations),
  erreur_absolue = abs(as.numeric(estimations) - I_ref)
)
print(comparaison)

# B. Repetitions independantes : moyenne, biais, variance et RMSE
M <- 250
resultats <- sapply(methods, function(fun) replicate(M, fun(n)))
biais <- colMeans(resultats) - I_ref
resume <- data.frame(
  methode = colnames(resultats),
  moyenne = colMeans(resultats),
  biais = biais,
  variance = apply(resultats, 2, var),
  RMSE = sqrt(colMeans((sweep(resultats, 2, I_ref, "-"))^2))
)
print(resume)

boxplot(as.data.frame(resultats),
        main = "Comparaison des estimateurs Monte-Carlo",
        ylab = "Estimation de l'integrale")

# C. Courbes de convergence : RMSE selon la taille d'echantillon
tailles <- c(100, 250, 500, 1000, 2000, 5000)
M_conv <- 200
rmse <- sapply(methods, function(fun) {
  sapply(tailles, function(nn) {
    valeurs <- replicate(M_conv, fun(nn))
    sqrt(mean((valeurs - I_ref)^2))
  })
})
matplot(tailles, rmse, type = "b", log = "xy", lty = 1,
        xlab = "Taille de l'echantillon n", ylab = "RMSE",
        main = "Convergence des estimateurs")
legend("topright", legend = colnames(rmse),
       col = seq_len(ncol(rmse)), lty = 1, pch = 1, cex = 0.7)

# Interpretation :
# - Le biais mesure l'ecart entre la moyenne des estimations et I_ref.
# - La variance mesure la dispersion des estimations repetees.
# - Le RMSE combine biais et dispersion ; plus il est faible,
#   plus l'estimateur est precis pour cette configuration.
