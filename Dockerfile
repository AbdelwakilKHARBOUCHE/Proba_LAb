FROM rocker/r-ver:4.4.2
WORKDIR /app
RUN R -e "install.packages(c('plumber','jsonlite'), repos='https://cloud.r-project.org')"
COPY backend/ ./backend/
EXPOSE 8000
ENV HOST=0.0.0.0
ENV PORT=8000
CMD ["Rscript", "backend/start-api.R"]
