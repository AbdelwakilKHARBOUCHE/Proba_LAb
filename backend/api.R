
library(plumber)
library(jsonlite)
<<<<<<< HEAD

# Locate simulations.R from either project root or backend directory
simulation_paths <- c(
  file.path("backend", "R", "simulations.R"),
  file.path("R", "simulations.R")
)

simulation_file <- simulation_paths[file.exists(simulation_paths)][1]

if (is.na(simulation_file)) {
  stop(
    paste0(
      "simulations.R not found. Working directory: ",
      getwd(),
      ". Checked: ",
      paste(simulation_paths, collapse = ", ")
    )
  )
}

source(simulation_file, local = TRUE)

# Restricted environment for the interactive R console
.a35_console_env <- new.env(parent = baseenv())

`%||%` <- function(x, y) if (is.null(x)) y else x

.a35_console_env$set.seed <- base::set.seed
.a35_console_env$rnorm <- stats::rnorm
.a35_console_env$runif <- stats::runif
.a35_console_env$rbinom <- stats::rbinom
.a35_console_env$rpois <- stats::rpois
.a35_console_env$rgeom <- stats::rgeom
.a35_console_env$rnbinom <- stats::rnbinom
.a35_console_env$rhyper <- stats::rhyper
.a35_console_env$rexp <- stats::rexp
.a35_console_env$rgamma <- stats::rgamma
.a35_console_env$rbeta <- stats::rbeta
.a35_console_env$rchisq <- stats::rchisq
.a35_console_env$rt <- stats::rt
.a35_console_env$rf <- stats::rf
.a35_console_env$rlnorm <- stats::rlnorm
.a35_console_env$rweibull <- stats::rweibull
.a35_console_env$rcauchy <- stats::rcauchy
.a35_console_env$rlogis <- stats::rlogis

.a35_console_env$mean <- base::mean
.a35_console_env$var <- stats::var
.a35_console_env$sd <- stats::sd
.a35_console_env$summary <- base::summary
.a35_console_env$head <- utils::head
.a35_console_env$tail <- utils::tail
.a35_console_env$length <- base::length
.a35_console_env$sum <- base::sum
.a35_console_env$min <- base::min
.a35_console_env$max <- base::max
.a35_console_env$quantile <- stats::quantile
.a35_console_env$table <- base::table
.a35_console_env$round <- base::round
=======
source("backend/R/simulations.R")

.a35_console_env <- new.env(parent=baseenv())
`%||%` <- function(x,y) if (is.null(x)) y else x
# Safe base/statistical functions exposed to the educational console.
.safe_functions <- c(
  "set.seed","c","seq","rep","matrix","data.frame","list","numeric","factor",
  "mean","var","sd","median","summary","head","tail","length","sum","min","max",
  "quantile","table","prop.table","round","sqrt","abs","log","log10","exp","pi",
  "cor","cov","sort","unique","which","is.na","na.omit","class","print","ls","str","names","paste","paste0","nchar","substr","as.Date","difftime","apply","lapply","sapply","cbind","rbind","complete.cases","is.finite","is.nan","nrow","ncol","dim","levels","rownames","colnames","as.numeric","ifelse","sample","seq_along","integer","cat","prop.table","IQR",
  # d/p/q/r families for all 17 distributions
  "dbinom","pbinom","qbinom","rbinom","dpois","ppois","qpois","rpois",
  "dgeom","pgeom","qgeom","rgeom","dnbinom","pnbinom","qnbinom","rnbinom",
  "dhyper","phyper","qhyper","rhyper","dnorm","pnorm","qnorm","rnorm",
  "dunif","punif","qunif","runif","dexp","pexp","qexp","rexp",
  "dgamma","pgamma","qgamma","rgamma","dbeta","pbeta","qbeta","rbeta",
  "dchisq","pchisq","qchisq","rchisq","dt","pt","qt","rt",
  "df","pf","qf","rf","dlnorm","plnorm","qlnorm","rlnorm",
  "dweibull","pweibull","qweibull","rweibull","dcauchy","pcauchy","qcauchy","rcauchy",
  "dlogis","plogis","qlogis","rlogis"
)
for (nm in .safe_functions) {
  fn <- get0(nm, envir=asNamespace("stats"), inherits=FALSE)
  if (is.null(fn)) fn <- get0(nm, envir=asNamespace("utils"), inherits=FALSE)
  if (is.null(fn)) fn <- get0(nm, envir=baseenv(), inherits=FALSE)
  if (is.null(fn)) stop(paste("Fonction R autorisée introuvable :", nm))
  assign(nm, fn, envir=.a35_console_env)
}
>>>>>>> 42205af8 (fix)
.a35_console_env$pi <- base::pi

#* CORS for local React/Vite development
#* @filter cors
function(req, res) {
  res$setHeader("Access-Control-Allow-Origin", "*")
  res$setHeader("Access-Control-Allow-Headers", "Content-Type")
  res$setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")

  if (req$REQUEST_METHOD == "OPTIONS") {
    res$status <- 200
    return(list())
  }

  forward()
}

#* Health check
#* @get /api/health
function() {
  list(
    status = "success",
    message = "A35 PROBA LAB R API is running",
    engine = R.version.string
  )
}

#* Distribution simulation using the R stats engine
#* @post /api/simulate
#* @serializer json
function(req, res) {
  body <- tryCatch(
    jsonlite::fromJSON(req$postBody, simplifyVector = FALSE),
    error = function(e) NULL
  )

  if (is.null(body) || is.null(body$distribution) || is.null(body$n)) {
    res$status <- 400
    return(list(error = "JSON attendu : distribution, n, params."))
  }

  tryCatch({
<<<<<<< HEAD
    out <- simulate_distribution(
      body$distribution,
      body$n,
      body$params %||% list()
    )

    out$data <- lapply(
      seq_len(nrow(out$data)),
      function(i) as.list(out$data[i, , drop = FALSE])
    )

    out$cdf <- lapply(
      seq_len(nrow(out$cdf)),
      function(i) as.list(out$cdf[i, , drop = FALSE])
    )

=======
    out <- simulate_distribution(body$distribution, body$n, body$params %||% list())
    # Recharts expects scalar values per row (not one-element arrays).
    to_rows <- function(frame) {
      lapply(seq_len(nrow(frame)), function(i) {
        row <- as.list(frame[i, , drop=TRUE])
        lapply(row, jsonlite::unbox)
      })
    }
    out$data <- to_rows(out$data)
    out$cdf <- to_rows(out$cdf)
    out$empirical_mean <- jsonlite::unbox(out$empirical_mean)
    out$empirical_variance <- jsonlite::unbox(out$empirical_variance)
    out$theoretical_mean <- jsonlite::unbox(out$theoretical_mean)
    out$theoretical_variance <- jsonlite::unbox(out$theoretical_variance)
    out$discrete <- jsonlite::unbox(out$discrete)
>>>>>>> 42205af8 (fix)
    out
  }, error = function(e) {
    res$status <- 400
    list(error = conditionMessage(e))
  })
}

#* Restricted interactive R console (approved statistical commands only)
#* @post /api/console
#* @serializer json
function(req, res) {
  body <- tryCatch(
    jsonlite::fromJSON(req$postBody, simplifyVector = FALSE),
    error = function(e) NULL
  )

  if (is.null(body) || is.null(body$code)) {
    res$status <- 400
    return(list(error = "Champ code manquant."))
  }

  code <- as.character(body$code)

  if (nchar(code) > 1200 || length(code) > 1) {
    res$status <- 400
    return(list(error = "Commande trop longue."))
  }

  expr <- tryCatch(
    parse(text = code),
    error = function(e) e
  )

  if (inherits(expr, "error")) {
    res$status <- 400
    return(list(error = conditionMessage(expr)))
  }

  allowed <- ls(.a35_console_env)
<<<<<<< HEAD

  walk <- function(node) {
    if (is.symbol(node)) {
      nm <- as.character(node)

      if (!(nm %in% c(
        allowed,
        "x", "n", "mu", "sigma", "p", "lambda",
        "size", "meanlog", "sdlog", "shape", "rate",
        "scale", "location", "df", "df1", "df2",
        "m", "n_fail", "k", "a", "b", "alpha", "beta"
      ))) {
        stop(paste("Nom non autorisé :", nm))
      }

    } else if (is.call(node)) {
      head <- as.character(node[[1]])

      if (!(head %in% c(
        "<-", "=", "+", "-", "*", "/", "^", "(",
        "[", ":", "c", "set.seed", "rnorm", "runif",
        "rbinom", "rpois", "rgeom", "rnbinom", "rhyper",
        "rexp", "rgamma", "rbeta", "rchisq", "rt", "rf",
        "rlnorm", "rweibull", "rcauchy", "rlogis",
        "mean", "var", "sd", "summary", "head", "tail",
        "length", "sum", "min", "max", "quantile",
        "table", "round"
      ))) {
        stop(paste("Fonction non autorisée :", head))
      }

      for (i in seq_along(node)[-1]) {
        walk(node[[i]])
      }

    } else if (is.expression(node)) {
      for (e in node) {
        walk(e)
      }
    }
=======
  allowed_symbols <- c(allowed,"x","y","z","n","N","mu","sigma","p","lambda","size","meanlog","sdlog","shape","rate","scale","location","df","df1","df2","m","n_fail","k","a","b","alpha","beta","q","probs","valeurs","freq","echantillon","resultats","S","Z","M","notes","age","nom","inscrit","i","j","u","v","somme","moyenne","variance","probabilite","prob_theo","freq_emp","comparaison","TRUE","FALSE","NA","NULL","lower.tail","log.p","ncp","shape1","shape2","prob","probability","replace","byrow","nrow","ncol","digits","type","units","format","na.rm","margin")
  allowed_calls <- c("<-","=","+","-","*","/","^","(","[",":", "[[", "if", "{", "<", ">", "<=", ">=", "==", "!=", "&", "|", "!", .safe_functions)
  walk <- function(node) {
    if (is.symbol(node)) {
      nm<-as.character(node)
      if (!(nm %in% allowed_symbols)) stop(paste("Nom non autorisé :",nm))
    } else if (is.call(node)) {
      head<-as.character(node[[1]])
      if (!(head %in% allowed_calls)) stop(paste("Fonction ou opérateur non autorisé :",head))
      for (i in seq_along(node)[-1]) walk(node[[i]])
    } else if (is.expression(node)) for (e in node) walk(e)
>>>>>>> 42205af8 (fix)
  }

  tryCatch({
    walk(expr)

    output <- capture.output({
      for (one_expr in expr) {
        value <- eval(one_expr, .a35_console_env)

        if (!is.null(value)) {
          print(value)
        }
      }
    })

    list(
      output = paste(output, collapse = "\n"),
      ok = TRUE
    )

  }, error = function(e) {
    res$status <- 400

    list(
      error = conditionMessage(e),
      ok = FALSE
    )
  })
}
