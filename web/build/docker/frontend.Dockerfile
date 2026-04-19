FROM node:20-alpine AS builder

WORKDIR /app
COPY web/frontend/package*.json ./
RUN npm install

COPY web/frontend/ ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/build build/
COPY --from=builder /app/node_modules node_modules/
COPY web/frontend/package*.json ./

EXPOSE 5173
ENV PORT=5173
ENV HOST=0.0.0.0

CMD ["node", "build/index.js"]
