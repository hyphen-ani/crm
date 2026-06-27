FROM node:18-alpine AS client-build
WORKDIR /app/client
COPY client/package.json ./
RUN npm install
COPY client/ ./
RUN npm run build

FROM node:18-alpine
WORKDIR /app/server
COPY server/package.json ./
RUN npm install
COPY server/ ./
COPY --from=client-build /app/client/dist ./public

EXPOSE 5000
ENV NODE_ENV=production
CMD ["node", "index.js"]
