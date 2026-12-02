# Run from the project root with: Rscript backend/start-api.R
pr <- plumber::plumb("backend/api.R")
pr$run(host = "127.0.0.1", port = 8000)
