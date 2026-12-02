
library(plumber)
library(jsonlite)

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

# Restricted environment for the interactive educational R console
.a35_console_env <- new.env(parent = baseenv())

`%||%` <- function(x, y) {
  if (is.null(x)) y else x
}

# Safe base/statistical functions exposed to the educational console
.safe_functions <- c(
  "set.seed", "c", "seq", "rep", "matrix", "data.frame",
  "list", "numeric", "factor",
  "mean", "var", "sd", "median", "summary", "head", "tail",
  "length", "sum", "min", "max", "quantile", "table",
  "prop.table", "round", "sqrt", "abs", "log", "log10",
  "exp", "pi", "cor", "cov", "sort", "unique", "which",
  "is.na", "na.omit", "class", "print", "ls", "str",
  "names", "paste", "paste0", "nchar", "substr",
  "as.Date", "difftime", "apply", "lapply", "sapply",
  "cbind", "rbind", "complete.cases", "is.finite",
  "is.nan", "nrow", "ncol", "dim", "levels", "rownames",
  "colnames", "as.numeric", "ifelse", "sample",
  "seq_along", "integer", "cat", "IQR",

  # Binomial distribution
  "dbinom", "pbinom", "qbinom", "rbinom",

  # Poisson distribution
  "dpois", "ppois", "qpois", "rpois",

  # Geometric distribution
  "dgeom", "pgeom", "qgeom", "rgeom",

  # Negative binomial distribution
  "dnbinom", "pnbinom", "qnbinom", "rnbinom",

  # Hypergeometric distribution
  "dhyper", "phyper", "qhyper", "rhyper",

  # Normal distribution
  "dnorm", "pnorm", "qnorm", "rnorm",

  # Uniform distribution
  "dunif", "punif", "qunif", "runif",

  # Exponential distribution
  "dexp", "pexp", "qexp", "rexp",

  # Gamma distribution
  "dgamma", "pgamma", "qgamma", "rgamma",

  # Beta distribution
  "dbeta", "pbeta", "qbeta", "rbeta",

  # Chi-square distribution
  "dchisq", "pchisq", "qchisq", "rchisq",

  # Student t distribution
  "dt", "pt", "qt", "rt",

  # F distribution
  "df", "pf", "qf", "rf",

  # Log-normal distribution
  "dlnorm", "plnorm", "qlnorm", "rlnorm",

  # Weibull distribution
  "dweibull", "pweibull", "qweibull", "rweibull",

  # Cauchy distribution
  "dcauchy", "pcauchy", "qcauchy", "rcauchy",

  # Logistic distribution
  "dlogis", "plogis", "qlogis", "rlogis"
)

# Load approved functions from stats, utils or base
for (nm in .safe_functions) {

  fn <- get0(
    nm,
    envir = asNamespace("stats"),
    inherits = FALSE
  )

  if (is.null(fn)) {
    fn <- get0(
      nm,
      envir = asNamespace("utils"),
      inherits = FALSE
    )
  }

  if (is.null(fn)) {
    fn <- get0(
      nm,
      envir = baseenv(),
      inherits = FALSE
    )
  }

  if (is.null(fn)) {
    stop(paste("Fonction R autorisée introuvable :", nm))
  }

  assign(nm, fn, envir = .a35_console_env)
}

.a35_console_env$pi <- base::pi

#* CORS for local React/Vite development
#* @filter cors
function(req, res) {

  res$setHeader("Access-Control-Allow-Origin", "*")
  res$setHeader("Access-Control-Allow-Headers", "Content-Type")
  res$setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  )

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
    jsonlite::fromJSON(
      req$postBody,
      simplifyVector = FALSE
    ),
    error = function(e) NULL
  )

  if (
    is.null(body) ||
    is.null(body$distribution) ||
    is.null(body$n)
  ) {
    res$status <- 400

    return(
      list(error = "JSON attendu : distribution, n, params.")
    )
  }

  tryCatch({

    out <- simulate_distribution(
      body$distribution,
      body$n,
      body$params %||% list()
    )

    # Convert data frames into JSON rows with scalar values
    # Recharts expects scalar values per row.
    to_rows <- function(frame) {

      lapply(seq_len(nrow(frame)), function(i) {

        row <- as.list(frame[i, , drop = TRUE])

        lapply(row, jsonlite::unbox)
      })
    }

    out$data <- to_rows(out$data)
    out$cdf <- to_rows(out$cdf)

    # Ensure statistical summary values are JSON scalars
    out$empirical_mean <- jsonlite::unbox(
      out$empirical_mean
    )

    out$empirical_variance <- jsonlite::unbox(
      out$empirical_variance
    )

    out$theoretical_mean <- jsonlite::unbox(
      out$theoretical_mean
    )

    out$theoretical_variance <- jsonlite::unbox(
      out$theoretical_variance
    )

    out$discrete <- jsonlite::unbox(out$discrete)

    out

  }, error = function(e) {

    res$status <- 400

    list(error = conditionMessage(e))
  })
}

#* Restricted interactive R console
#* Approved statistical commands only
#* @post /api/console
#* @serializer json
function(req, res) {

  body <- tryCatch(
    jsonlite::fromJSON(
      req$postBody,
      simplifyVector = FALSE
    ),
    error = function(e) NULL
  )

  if (is.null(body) || is.null(body$code)) {

    res$status <- 400

    return(
      list(error = "Champ code manquant.")
    )
  }

  code <- as.character(body$code)

  if (nchar(code) > 1200 || length(code) > 1) {

    res$status <- 400

    return(
      list(error = "Commande trop longue.")
    )
  }

  expr <- tryCatch(
    parse(text = code),
    error = function(e) e
  )

  if (inherits(expr, "error")) {

    res$status <- 400

    return(
      list(error = conditionMessage(expr))
    )
  }

  allowed <- ls(.a35_console_env)

  allowed_symbols <- c(
    allowed,
    "x", "y", "z", "n", "N",
    "mu", "sigma", "p", "lambda",
    "size", "meanlog", "sdlog",
    "shape", "rate", "scale", "location",
    "df", "df1", "df2", "m", "n_fail",
    "k", "a", "b", "alpha", "beta",
    "q", "probs", "valeurs", "freq",
    "echantillon", "resultats",
    "S", "Z", "M", "notes", "age",
    "nom", "inscrit", "i", "j", "u", "v",
    "somme", "moyenne", "variance",
    "probabilite", "prob_theo",
    "freq_emp", "comparaison",
    "TRUE", "FALSE", "NA", "NULL",
    "lower.tail", "log.p", "ncp",
    "shape1", "shape2", "prob",
    "probability", "replace", "byrow",
    "nrow", "ncol", "digits", "type",
    "units", "format", "na.rm", "margin"
  )

  allowed_calls <- c(
    "<-", "=", "+", "-", "*", "/", "^",
    "(", "[", "[[", ":", "if", "{",
    "<", ">", "<=", ">=", "==", "!=",
    "&", "|", "!",
    .safe_functions
  )

  # Validate every expression before execution
  walk <- function(node) {

    if (is.symbol(node)) {

      nm <- as.character(node)

      if (!(nm %in% allowed_symbols)) {
        stop(paste("Nom non autorisé :", nm))
      }

    } else if (is.call(node)) {

      head <- as.character(node[[1]])

      if (!(head %in% allowed_calls)) {
        stop(
          paste(
            "Fonction ou opérateur non autorisé :",
            head
          )
        )
      }

      for (i in seq_along(node)[-1]) {
        walk(node[[i]])
      }

    } else if (is.expression(node)) {

      for (e in node) {
        walk(e)
      }
    }
  }

  tryCatch({

    walk(expr)

    output <- capture.output({

      for (one_expr in expr) {

        value <- eval(
          one_expr,
          .a35_console_env
        )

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
