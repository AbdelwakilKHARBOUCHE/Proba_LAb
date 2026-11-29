
FROM rocker/r-ver:4.4.2

WORKDIR /app

# 1. Install Linux system dependencies required by R packages
RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    pkg-config \
    make \
    g++ \
    libcurl4-openssl-dev \
    libssl-dev \
    libxml2-dev \
    zlib1g-dev \
    libsodium-dev \
    libuv1-dev \
    && rm -rf /var/lib/apt/lists/*

# 2. Install R API packages
RUN R -e "options(repos = c(CRAN = 'https://cloud.r-project.org')); install.packages(c('jsonlite', 'plumber')); stopifnot(requireNamespace('plumber', quietly=TRUE), requireNamespace('jsonlite', quietly=TRUE))"

# 3. Copy backend
COPY backend/ ./backend/

# 4. Configure server
EXPOSE 8000

ENV HOST=0.0.0.0
ENV PORT=8000

# 5. Start R API
CMD ["Rscript", "backend/start-api.R"]
