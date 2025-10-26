FROM node:18-alpine

# Create app directory
WORKDIR /usr/src/app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Bundle app source
COPY . .

# Create data directory for emails.txt
RUN mkdir -p /usr/src/app/data

# Expose port
EXPOSE 3000

# Start server
CMD ["npm", "start"]
