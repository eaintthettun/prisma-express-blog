FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Install app dependencies first for better layer caching
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Copy Prisma schema before generating client
COPY prisma ./prisma/
RUN npx prisma generate

# Copy remaining application source code
COPY . .

# Express app listens on port 5000 inside the container
ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

# Push schema (or run migrations) and start the server
CMD ["sh", "-c", "npx prisma db push && node app.js"]