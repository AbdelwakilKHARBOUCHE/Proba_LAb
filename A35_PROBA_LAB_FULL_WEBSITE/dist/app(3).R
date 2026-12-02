# =====================================================================
#  DÉMO : Les lois de probabilité en R (application Shiny)
#  Lancement :
#     install.packages("shiny")      # une seule fois
#     shiny::runApp("app.R")         # ou bouton "Run App" dans RStudio
# =====================================================================

library(shiny)

lois_choix <- list(
  "Lois discrètes"  = c("Binomiale", "Poisson", "Géométrique",
                        "Binomiale négative", "Hypergéométrique"),
  "Lois continues"  = c("Normale", "Uniforme", "Exponentielle", "Gamma", "Bêta",
                        "Khi-deux", "Student", "Fisher", "Log-normale",
                        "Weibull", "Cauchy", "Logistique")
)

# ---------------------------------------------------------------------
# INTERFACE
# ---------------------------------------------------------------------
ui <- fluidPage(
  titlePanel("Démo : lois de probabilité en R"),

  sidebarLayout(
    sidebarPanel(
      selectInput("loi", "Choisir une loi :", choices = lois_choix, selected = "Normale"),
      uiOutput("params"),
      hr(),
      numericInput("n", "Taille de l'échantillon simulé :",
                   value = 1000, min = 10, max = 100000, step = 100),
      actionButton("simuler", "Nouvelle simulation", class = "btn-primary")
    ),

    mainPanel(
      tabsetPanel(
        # --- Onglet 1 : forme de la loi
        tabPanel("Distribution",
                 plotOutput("plot_dist", height = "300px"),
                 plotOutput("plot_cdf", height = "300px")),

        # --- Onglet 2 : calcul de probabilités
        tabPanel("Probabilités",
                 br(),
                 radioButtons("type_proba", "Que voulez-vous calculer ?",
                              choices = c("P(X ≤ x)" = "inf",
                                          "P(X ≥ x)" = "sup",
                                          "P(a ≤ X ≤ b)" = "inter")),
                 conditionalPanel("input.type_proba != 'inter'",
                                  numericInput("x", "x =", value = 1)),
                 conditionalPanel("input.type_proba == 'inter'",
                                  numericInput("a", "a =", value = -1),
                                  numericInput("b", "b =", value = 1)),
                 h4("Résultat"),
                 verbatimTextOutput("resultat")),

        # --- Onglet 3 : simulation
        tabPanel("Simulation",
                 plotOutput("plot_sim", height = "320px"),
                 h4("Théorie vs échantillon simulé"),
                 tableOutput("stats_sim"),
                 textOutput("note_loi")),

        # --- Onglet 4 : application concrète
        tabPanel("Application : contrôle qualité",
                 br(),
                 p("Une usine reçoit des lots de pièces. On contrôle un échantillon de",
                   strong("n"), "pièces et on accepte le lot si le nombre de pièces",
                   "défectueuses est au plus égal à", strong("c"),
                   ". Le nombre de défauts suit une loi binomiale B(n, p)."),
                 sliderInput("n_ctrl", "Taille de l'échantillon contrôlé n :",
                             min = 10, max = 200, value = 50),
                 sliderInput("c_ctrl", "Seuil d'acceptation c :",
                             min = 0, max = 10, value = 2),
                 sliderInput("p_ctrl", "Vrai taux de défauts p :",
                             min = 0, max = 0.3, value = 0.03, step = 0.005),
                 verbatimTextOutput("res_ctrl"),
                 plotOutput("plot_ctrl", height = "300px"))
      )
    )
  )
)

# ---------------------------------------------------------------------
# SERVEUR
# ---------------------------------------------------------------------
server <- function(input, output, session) {

  # ---- Paramètres affichés selon la loi choisie
  output$params <- renderUI({
    switch(input$loi,
      "Binomiale" = tagList(
        numericInput("size", "Nombre d'essais n :", value = 10, min = 1, step = 1),
        sliderInput("prob", "Probabilité de succès p :",
                    min = 0, max = 1, value = 0.3, step = 0.01)),
      "Poisson" = numericInput("lambda", "Paramètre λ :", value = 4, min = 0.1, step = 0.5),
      "Géométrique" = sliderInput("ge_p", "Probabilité de succès p :",
                                  min = 0.01, max = 1, value = 0.3, step = 0.01),
      "Binomiale négative" = tagList(
        numericInput("nb_size", "Nombre de succès visés r :", value = 3, min = 1, step = 1),
        sliderInput("nb_prob", "Probabilité de succès p :",
                    min = 0.01, max = 1, value = 0.4, step = 0.01)),
      "Hypergéométrique" = tagList(
        numericInput("h_m", "Éléments « succès » dans l'urne (m) :", value = 20, min = 1, step = 1),
        numericInput("h_n", "Éléments « échec » dans l'urne (n) :", value = 30, min = 1, step = 1),
        numericInput("h_k", "Nombre de tirages sans remise (k) :", value = 10, min = 1, step = 1)),

      "Normale" = tagList(
        numericInput("mu", "Moyenne μ :", value = 0),
        numericInput("sigma", "Écart-type σ :", value = 1, min = 0.01, step = 0.1)),
      "Uniforme" = tagList(
        numericInput("umin", "Borne a :", value = 0),
        numericInput("umax", "Borne b :", value = 1)),
      "Exponentielle" = numericInput("rate", "Taux λ :", value = 1, min = 0.01, step = 0.1),
      "Gamma" = tagList(
        numericInput("g_shape", "Forme (shape) :", value = 2, min = 0.1, step = 0.5),
        numericInput("g_rate", "Taux (rate) :", value = 1, min = 0.01, step = 0.1)),
      "Bêta" = tagList(
        numericInput("b_a", "Paramètre α (shape1) :", value = 2, min = 0.1, step = 0.5),
        numericInput("b_b", "Paramètre β (shape2) :", value = 5, min = 0.1, step = 0.5)),
      "Khi-deux" = numericInput("chi_df", "Degrés de liberté :", value = 4, min = 1, step = 1),
      "Student" = numericInput("t_df", "Degrés de liberté :", value = 5, min = 1, step = 1),
      "Fisher" = tagList(
        numericInput("f_df1", "Degrés de liberté df1 :", value = 5, min = 1, step = 1),
        numericInput("f_df2", "Degrés de liberté df2 :", value = 10, min = 1, step = 1)),
      "Log-normale" = tagList(
        numericInput("ln_mu", "Moyenne du log (meanlog) :", value = 0, step = 0.1),
        numericInput("ln_sd", "Écart-type du log (sdlog) :", value = 0.5, min = 0.01, step = 0.1)),
      "Weibull" = tagList(
        numericInput("w_shape", "Forme (shape) :", value = 1.5, min = 0.1, step = 0.1),
        numericInput("w_scale", "Échelle (scale) :", value = 1, min = 0.01, step = 0.1)),
      "Cauchy" = tagList(
        numericInput("c_loc", "Position (location) :", value = 0, step = 0.5),
        numericInput("c_scale", "Échelle (scale) :", value = 1, min = 0.01, step = 0.1)),
      "Logistique" = tagList(
        numericInput("lg_loc", "Position (location) :", value = 0, step = 0.5),
        numericInput("lg_scale", "Échelle (scale) :", value = 1, min = 0.01, step = 0.1))
    )
  })

  # ---- Objet "loi" : regroupe d, p, r, moyenne, variance, support
  loi_obj <- reactive({
    switch(input$loi,

      # ================= DISCRÈTES =================
      "Binomiale" = {
        req(input$size, input$prob)
        n <- round(input$size); pr <- input$prob
        list(discrete = TRUE,
             d = function(x) dbinom(x, n, pr),
             p = function(x) pbinom(x, n, pr),
             r = function(m) rbinom(m, n, pr),
             moy = n * pr, var = n * pr * (1 - pr),
             support = 0:n, note = NULL)
      },

      "Poisson" = {
        req(input$lambda)
        validate(need(input$lambda > 0, "λ doit être strictement positif."))
        l <- input$lambda
        list(discrete = TRUE,
             d = function(x) dpois(x, l),
             p = function(x) ppois(x, l),
             r = function(m) rpois(m, l),
             moy = l, var = l,
             support = 0:qpois(0.9999, l), note = NULL)
      },

      "Géométrique" = {
        req(input$ge_p)
        validate(need(input$ge_p > 0 && input$ge_p <= 1, "Il faut 0 < p ≤ 1."))
        pr <- input$ge_p
        list(discrete = TRUE,
             d = function(x) dgeom(x, pr),
             p = function(x) pgeom(x, pr),
             r = function(m) rgeom(m, pr),
             moy = (1 - pr) / pr, var = (1 - pr) / pr^2,
             support = 0:max(qgeom(0.9999, pr), 1),
             note = "En R, la loi géométrique compte le nombre d'ÉCHECS avant le premier succès (valeurs 0, 1, 2, ...). Dans beaucoup de cours, on compte le nombre d'essais (valeurs 1, 2, 3, ...) : il suffit d'ajouter 1.")
      },

      "Binomiale négative" = {
        req(input$nb_size, input$nb_prob)
        validate(need(input$nb_size > 0, "r doit être > 0."),
                 need(input$nb_prob > 0 && input$nb_prob <= 1, "Il faut 0 < p ≤ 1."))
        r <- input$nb_size; pr <- input$nb_prob
        list(discrete = TRUE,
             d = function(x) dnbinom(x, size = r, prob = pr),
             p = function(x) pnbinom(x, size = r, prob = pr),
             r = function(m) rnbinom(m, size = r, prob = pr),
             moy = r * (1 - pr) / pr, var = r * (1 - pr) / pr^2,
             support = 0:max(qnbinom(0.9999, size = r, prob = pr), 1),
             note = "Binomiale négative : nombre d'ÉCHECS avant d'obtenir r succès. Avec r = 1, on retrouve la loi géométrique.")
      },

      "Hypergéométrique" = {
        req(input$h_m, input$h_n, input$h_k)
        m <- round(input$h_m); n <- round(input$h_n); k <- round(input$h_k)
        validate(need(k <= m + n, "Il faut k ≤ m + n (on ne peut pas tirer plus que le contenu de l'urne)."))
        N <- m + n
        list(discrete = TRUE,
             d = function(x) dhyper(x, m, n, k),
             p = function(x) phyper(x, m, n, k),
             r = function(nn) rhyper(nn, m, n, k),
             moy = k * m / N,
             var = k * (m / N) * (n / N) * (N - k) / max(N - 1, 1),
             support = max(0, k - n):min(k, m),
             note = "Hypergéométrique : tirages SANS remise. Nombre de « succès » parmi k éléments tirés dans une urne de m succès et n échecs. Si l'urne est très grande, elle ressemble à une binomiale.")
      },

      # ================= CONTINUES =================
      "Normale" = {
        req(input$mu, input$sigma)
        validate(need(input$sigma > 0, "σ doit être strictement positif."))
        mu <- input$mu; s <- input$sigma
        list(discrete = FALSE,
             d = function(x) dnorm(x, mu, s),
             p = function(x) pnorm(x, mu, s),
             r = function(n) rnorm(n, mu, s),
             moy = mu, var = s^2,
             xlim = c(mu - 4 * s, mu + 4 * s), note = NULL)
      },

      "Uniforme" = {
        req(input$umin, input$umax)
        validate(need(input$umax > input$umin, "Il faut b > a."))
        a <- input$umin; b <- input$umax; w <- b - a
        list(discrete = FALSE,
             d = function(x) dunif(x, a, b),
             p = function(x) punif(x, a, b),
             r = function(n) runif(n, a, b),
             moy = (a + b) / 2, var = w^2 / 12,
             xlim = c(a - 0.2 * w, b + 0.2 * w), note = NULL)
      },

      "Exponentielle" = {
        req(input$rate)
        validate(need(input$rate > 0, "Le taux doit être strictement positif."))
        rt <- input$rate
        list(discrete = FALSE,
             d = function(x) dexp(x, rt),
             p = function(x) pexp(x, rt),
             r = function(n) rexp(n, rt),
             moy = 1 / rt, var = 1 / rt^2,
             xlim = c(0, qexp(0.999, rt)), note = NULL)
      },

      "Gamma" = {
        req(input$g_shape, input$g_rate)
        validate(need(input$g_shape > 0 && input$g_rate > 0, "Les paramètres doivent être > 0."))
        sh <- input$g_shape; rt <- input$g_rate
        list(discrete = FALSE,
             d = function(x) dgamma(x, sh, rt),
             p = function(x) pgamma(x, sh, rt),
             r = function(n) rgamma(n, sh, rt),
             moy = sh / rt, var = sh / rt^2,
             xlim = c(0, qgamma(0.999, sh, rt)), note = NULL)
      },

      "Bêta" = {
        req(input$b_a, input$b_b)
        validate(need(input$b_a > 0 && input$b_b > 0, "α et β doivent être > 0."))
        a <- input$b_a; b <- input$b_b
        list(discrete = FALSE,
             d = function(x) dbeta(x, a, b),
             p = function(x) pbeta(x, a, b),
             r = function(n) rbeta(n, a, b),
             moy = a / (a + b), var = a * b / ((a + b)^2 * (a + b + 1)),
             xlim = c(0, 1), note = "La loi Bêta est définie sur [0, 1] : utile pour modéliser une proportion ou une probabilité.")
      },

      "Khi-deux" = {
        req(input$chi_df)
        validate(need(input$chi_df > 0, "Il faut df > 0."))
        k <- input$chi_df
        list(discrete = FALSE,
             d = function(x) dchisq(x, k),
             p = function(x) pchisq(x, k),
             r = function(n) rchisq(n, k),
             moy = k, var = 2 * k,
             xlim = c(0, qchisq(0.999, k)), note = NULL)
      },

      "Student" = {
        req(input$t_df)
        validate(need(input$t_df > 0, "Il faut df > 0."))
        k <- input$t_df
        lim <- min(qt(0.995, k), 15)
        list(discrete = FALSE,
             d = function(x) dt(x, k),
             p = function(x) pt(x, k),
             r = function(n) rt(n, k),
             moy = if (k > 1) 0 else NA_real_,
             var = if (k > 2) k / (k - 2) else if (k > 1) Inf else NA_real_,
             xlim = c(-lim, lim),
             note = "Student : la moyenne n'existe que si df > 1 et la variance que si df > 2. Quand df grandit, la loi se rapproche de N(0,1).")
      },

      "Fisher" = {
        req(input$f_df1, input$f_df2)
        validate(need(input$f_df1 > 0 && input$f_df2 > 0, "Il faut df1 > 0 et df2 > 0."))
        d1 <- input$f_df1; d2 <- input$f_df2
        list(discrete = FALSE,
             d = function(x) df(x, d1, d2),
             p = function(x) pf(x, d1, d2),
             r = function(n) rf(n, d1, d2),
             moy = if (d2 > 2) d2 / (d2 - 2) else NA_real_,
             var = if (d2 > 4) 2 * d2^2 * (d1 + d2 - 2) / (d1 * (d2 - 2)^2 * (d2 - 4)) else NA_real_,
             xlim = c(0, min(qf(0.99, d1, d2), 15)),
             note = "Fisher : la moyenne n'existe que si df2 > 2 et la variance que si df2 > 4.")
      },

      "Log-normale" = {
        req(input$ln_mu, input$ln_sd)
        validate(need(input$ln_sd > 0, "sdlog doit être > 0."))
        m <- input$ln_mu; s <- input$ln_sd
        list(discrete = FALSE,
             d = function(x) dlnorm(x, m, s),
             p = function(x) plnorm(x, m, s),
             r = function(n) rlnorm(n, m, s),
             moy = exp(m + s^2 / 2), var = (exp(s^2) - 1) * exp(2 * m + s^2),
             xlim = c(0, qlnorm(0.99, m, s)),
             note = "Log-normale : si X suit cette loi, alors log(X) suit une loi normale N(meanlog, sdlog²). Fréquente pour les revenus, les prix, les durées.")
      },

      "Weibull" = {
        req(input$w_shape, input$w_scale)
        validate(need(input$w_shape > 0 && input$w_scale > 0, "Les paramètres doivent être > 0."))
        k <- input$w_shape; lam <- input$w_scale
        list(discrete = FALSE,
             d = function(x) dweibull(x, k, lam),
             p = function(x) pweibull(x, k, lam),
             r = function(n) rweibull(n, k, lam),
             moy = lam * gamma(1 + 1 / k),
             var = lam^2 * (gamma(1 + 2 / k) - gamma(1 + 1 / k)^2),
             xlim = c(0, qweibull(0.999, k, lam)),
             note = "Weibull : loi de durée de vie en fiabilité. shape = 1 redonne la loi exponentielle.")
      },

      "Cauchy" = {
        req(input$c_loc, input$c_scale)
        validate(need(input$c_scale > 0, "L'échelle doit être > 0."))
        loc <- input$c_loc; sc <- input$c_scale
        lim <- qcauchy(0.975) * sc
        list(discrete = FALSE,
             d = function(x) dcauchy(x, loc, sc),
             p = function(x) pcauchy(x, loc, sc),
             r = function(n) rcauchy(n, loc, sc),
             moy = NA_real_, var = NA_real_,
             xlim = c(loc - lim, loc + lim),
             note = "Cauchy : cette loi n'a NI espérance NI variance. La moyenne simulée ne se stabilise jamais : relancez la simulation plusieurs fois pour le voir.")
      },

      "Logistique" = {
        req(input$lg_loc, input$lg_scale)
        validate(need(input$lg_scale > 0, "L'échelle doit être > 0."))
        loc <- input$lg_loc; sc <- input$lg_scale
        lim <- qlogis(0.999) * sc
        list(discrete = FALSE,
             d = function(x) dlogis(x, loc, sc),
             p = function(x) plogis(x, loc, sc),
             r = function(n) rlogis(n, loc, sc),
             moy = loc, var = sc^2 * pi^2 / 3,
             xlim = c(loc - lim, loc + lim),
             note = "Logistique : ressemble à la loi normale avec des queues un peu plus lourdes. Sa fonction de répartition est la fonction sigmoïde utilisée en régression logistique et en réseaux de neurones.")
      }
    )
  })

  # ---- Échantillon simulé (se relance avec le bouton ou si la loi change)
  ech <- reactive({
    input$simuler
    req(input$n)
    loi_obj()$r(input$n)
  })

  # ---- Onglet 1 : densité / probabilités
  output$plot_dist <- renderPlot({
    f <- loi_obj()
    if (f$discrete) {
      plot(f$support, f$d(f$support), type = "h", lwd = 6, col = "steelblue",
           xlab = "k", ylab = "P(X = k)", main = paste("Loi", input$loi, "- P(X = k)"))
    } else {
      x <- seq(f$xlim[1], f$xlim[2], length.out = 500)
      dens <- f$d(x)
      dens[!is.finite(dens)] <- NA          # densité infinie aux bords (ex. Gamma, Bêta)
      plot(x, dens, type = "l", lwd = 3, col = "steelblue",
           xlab = "x", ylab = "f(x)", main = paste("Loi", input$loi, "- densité"))
      ok <- is.finite(dens)
      polygon(c(x[ok], rev(x[ok])), c(dens[ok], rep(0, sum(ok))),
              col = adjustcolor("steelblue", 0.25), border = NA)
    }
  })

  # ---- Onglet 1 : fonction de répartition
  output$plot_cdf <- renderPlot({
    f <- loi_obj()
    if (f$discrete) {
      plot(f$support, f$p(f$support), type = "s", lwd = 3, col = "firebrick",
           xlab = "k", ylab = "P(X ≤ k)", ylim = c(0, 1),
           main = "Fonction de répartition")
    } else {
      x <- seq(f$xlim[1], f$xlim[2], length.out = 500)
      plot(x, f$p(x), type = "l", lwd = 3, col = "firebrick",
           xlab = "x", ylab = "P(X ≤ x)", ylim = c(0, 1),
           main = "Fonction de répartition")
    }
    abline(h = c(0, 1), lty = 3, col = "grey60")
  })

  # ---- Onglet 2 : calcul de probabilités (théorie + Monte-Carlo)
  output$resultat <- renderText({
    f <- loi_obj(); e <- ech()
    req(input$type_proba)
    dec <- if (f$discrete) 1 else 0   # pour P(X >= x) en discret : 1 - F(x-1)

    if (input$type_proba == "inf") {
      req(input$x)
      theo <- f$p(input$x)
      emp  <- mean(e <= input$x)
      lbl  <- sprintf("P(X ≤ %s)", input$x)
    } else if (input$type_proba == "sup") {
      req(input$x)
      theo <- 1 - f$p(input$x - dec)
      emp  <- mean(e >= input$x)
      lbl  <- sprintf("P(X ≥ %s)", input$x)
    } else {
      req(input$a, input$b)
      validate(need(input$b >= input$a, "Il faut b ≥ a."))
      theo <- f$p(input$b) - f$p(input$a - dec)
      emp  <- mean(e >= input$a & e <= input$b)
      lbl  <- sprintf("P(%s ≤ X ≤ %s)", input$a, input$b)
    }

    sprintf("%s\n  Valeur exacte (loi)        : %.4f\n  Estimation par simulation  : %.4f  (n = %d)",
            lbl, theo, emp, length(e))
  })

  # ---- Onglet 3 : histogramme de l'échantillon vs loi théorique
  output$plot_sim <- renderPlot({
    f <- loi_obj(); e <- ech()
    if (f$discrete) {
      brk <- seq(min(e) - 0.5, max(e) + 0.5, by = 1)
      hist(e, breaks = brk, freq = FALSE, col = "lightgray", border = "white",
           main = "Échantillon simulé vs loi théorique", xlab = "valeurs")
      k <- min(e):max(e)
      points(k, f$d(k), pch = 19, col = "red", cex = 1.3)
      lines(k, f$d(k), col = "red", lwd = 2)
    } else {
      xl  <- f$xlim
      brk <- sort(unique(c(min(e, xl[1]), seq(xl[1], xl[2], length.out = 41), max(e, xl[2]))))
      h   <- hist(e, breaks = brk, plot = FALSE)
      x   <- seq(xl[1], xl[2], length.out = 500)
      dens <- f$d(x); dens[!is.finite(dens)] <- NA
      ymax <- max(h$density[h$mids >= xl[1] & h$mids <= xl[2]], dens, na.rm = TRUE) * 1.05
      plot(h, freq = FALSE, xlim = xl, ylim = c(0, ymax), col = "lightgray", border = "white",
           main = "Échantillon simulé vs densité théorique", xlab = "valeurs")
      lines(x, dens, col = "red", lwd = 3)
    }
    legend("topright", legend = c("Échantillon", "Loi théorique"),
           fill = c("lightgray", NA), border = c("lightgray", NA),
           lty = c(NA, 1), col = c(NA, "red"), lwd = c(NA, 2), bty = "n")
  })

  output$stats_sim <- renderTable({
    f <- loi_obj(); e <- ech()
    data.frame(
      Grandeur = c("Moyenne", "Variance", "Écart-type"),
      Théorique = c(f$moy, f$var, sqrt(f$var)),
      Simulé = c(mean(e), var(e), sd(e))
    )
  }, digits = 4, na = "n'existe pas")

  output$note_loi <- renderText({
    n <- loi_obj()$note
    if (is.null(n)) "" else n
  })

  # ---- Onglet 4 : contrôle qualité (binomiale)
  output$res_ctrl <- renderText({
    pa <- pbinom(input$c_ctrl, input$n_ctrl, input$p_ctrl)
    sprintf(paste0("Probabilité d'accepter le lot      : %.1f %%\n",
                   "Probabilité de refuser le lot      : %.1f %%\n",
                   "Nombre moyen de défauts attendus   : %.2f"),
            100 * pa, 100 * (1 - pa), input$n_ctrl * input$p_ctrl)
  })

  output$plot_ctrl <- renderPlot({
    p <- seq(0, 0.3, by = 0.002)
    pa <- pbinom(input$c_ctrl, input$n_ctrl, p)
    plot(p, pa, type = "l", lwd = 3, col = "darkgreen", ylim = c(0, 1),
         xlab = "Vrai taux de défauts p", ylab = "P(accepter le lot)",
         main = "Courbe d'efficacité du plan de contrôle")
    abline(v = input$p_ctrl, col = "red", lty = 2, lwd = 2)
    points(input$p_ctrl, pbinom(input$c_ctrl, input$n_ctrl, input$p_ctrl),
           pch = 19, col = "red", cex = 1.5)
    grid()
  })
}

# ---------------------------------------------------------------------
shinyApp(ui, server)
