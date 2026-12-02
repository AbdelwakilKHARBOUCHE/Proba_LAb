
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
