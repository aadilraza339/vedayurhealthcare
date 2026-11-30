FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm install

# Copy source code
COPY . .

# Build Next.js application
RUN npm run build

# Expose default port
ENV PORT=3000
EXPOSE 3000

# Start Next.js on dynamic port provided by Render / cloud host
CMD ["sh", "-c", "npm start"]
