FROM node:22-slim AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
# The build puts everything the server needs into dist, so there is no node_modules here.
COPY --from=build /src/dist/dwings-web dist/dwings-web
USER node
EXPOSE 4000
CMD ["node", "dist/dwings-web/server/server.mjs"]
