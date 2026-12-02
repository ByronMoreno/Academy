# ==============================================================================
# Build stage - Node 22 + Vite
# ==============================================================================
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

# ==============================================================================
# Runtime stage - Nginx ligero con proxy /api -> backend:8080
# ==============================================================================
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
