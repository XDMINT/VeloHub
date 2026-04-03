# ---- Stage 1: Build ----
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies first (layer cache)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
# Build-time arg für den MapTiler API Key
ARG VITE_MAPTILER_KEY=""
ENV VITE_MAPTILER_KEY=${VITE_MAPTILER_KEY}
RUN npm run build

# ---- Stage 2: Serve ----
FROM nginx:1.27-alpine

# nginx config: static files + API reverse proxy zu app:8080
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Built assets aus Stage 1
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

