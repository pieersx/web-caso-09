FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY services/orders/package*.json services/orders/
RUN npm install --workspace services/orders --omit=dev
COPY services/orders services/orders
WORKDIR /app/services/orders
EXPOSE 3003
CMD ["npm", "start"]
