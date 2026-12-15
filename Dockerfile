# Frontend image: build the React app, serve it with Nginx and proxy /api to
# the backend given by BACKEND_URL at container start.

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY src ./src
RUN npm run build

FROM nginx:1.29-alpine
# substitute only BACKEND_URL in the template, never Nginx variables
ENV NGINX_ENVSUBST_FILTER=^BACKEND_URL$
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 nginx/15-check-backend-url.sh /docker-entrypoint.d/15-check-backend-url.sh
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
