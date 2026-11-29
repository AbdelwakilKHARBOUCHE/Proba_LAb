# Run from the project root with: Rscript backend/start-api.R
pr <- plumber::plumb("backend/api.R")
host <- Sys.getenv("HOST", "0.0.0.0")
port <- as.integer(Sys.getenv("PORT", "8000"))
pr$run(host = host, port = port)
