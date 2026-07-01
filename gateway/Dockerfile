FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
COPY gateway/package*.json gateway/
RUN npm install --workspace gateway --omit=dev
COPY gateway gateway
WORKDIR /app/gateway
EXPOSE 3000
CMD ["npm", "start"]
