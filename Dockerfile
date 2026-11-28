FROM node:24-alpine AS build

WORKDIR /app
COPY package*.json bun.lock ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm install --omit=dev --legacy-peer-deps
COPY --from=build /app/dist ./dist
COPY --from=build /app/server ./server
COPY --from=build /app/server.ts ./server.ts
COPY --from=build /app/src/shared ./src/shared

EXPOSE 3000
CMD ["npm", "start"]
