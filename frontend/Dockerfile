ARG NODE_IMAGE=node:24-alpine
ARG STATIC_IMAGE=busybox:1.37
FROM ${NODE_IMAGE} AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
RUN npm run build

FROM ${STATIC_IMAGE}
COPY --from=build /app/dist /www
USER 65534:65534
EXPOSE 8080
CMD ["httpd", "-f", "-p", "8080", "-h", "/www"]
