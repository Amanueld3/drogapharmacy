# Use official Node.js 18 image (>=18.18)
FROM node:18

# Set working directory inside the container
WORKDIR /usr/src/app

# Install system dependencies for Prisma binary
RUN apt-get update && apt-get install -y libssl-dev

# Copy package.json and package-lock.json (if exists)
COPY package*.json ./ 

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Run prisma generate to create the correct Prisma client for the container
RUN npx prisma generate

# Expose port 3000 for the app
EXPOSE 3000

# Start the app
CMD ["node", "index.js"]
