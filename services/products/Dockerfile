FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY services/products/package*.json services/products/
RUN npm install --workspace services/products --omit=dev
COPY services/products services/products
WORKDIR /app/services/products
EXPOSE 3001
CMD ["npm", "start"]
