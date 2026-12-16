# ---------- Build React (Vite) ----------
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# npm ci co the bao lech lock file voi goi WASM tuy chon (loi npm) -> fallback npm install
RUN npm ci --no-audit --no-fund || npm install --no-audit --no-fund
COPY . .
# Production goi API cung domain: /api (Nginx chuyen tiep sang backend)
ARG VITE_API_BASE=/api
ENV VITE_API_BASE=$VITE_API_BASE
RUN npm run build

# ---------- Nginx phuc vu file tinh + reverse proxy /api ----------
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Cau hinh mac dinh (HTTP). Ban production mount de len file nay bang ban co SSL.
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80 443
