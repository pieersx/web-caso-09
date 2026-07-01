FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY services/inventory/package*.json services/inventory/
RUN npm install --workspace services/inventory --omit=dev
COPY services/inventory services/inventory
WORKDIR /app/services/inventory
EXPOSE 3002
CMD ["npm", "start"]
