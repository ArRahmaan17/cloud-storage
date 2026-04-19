FROM node:20-alpine

WORKDIR /app

# Copy package.json and install dependencies
COPY web/backend/package*.json ./
RUN npm install

# Copy source code
COPY web/backend/ ./

# Build TypeScript code
RUN npm run build

# Expose API port
EXPOSE 3000

# Start script
COPY web/build/docker/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]
