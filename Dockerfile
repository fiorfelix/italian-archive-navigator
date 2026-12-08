# Container image for the public MCP server (self-hosted; see deploy/homeserver/README.md).
# Stage 1 builds the code and downloads the official open data into data/navigator.sqlite, as the
# Render build does. Stage 2 keeps only what the server reads at run time.
FROM node:26-trixie-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
COPY data ./data
COPY templates ./templates
RUN npm run build && npm run refresh-data && rm -rf data/raw

FROM node:26-trixie-slim
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY --from=build /app/data ./data
COPY --from=build /app/templates ./templates
USER node
EXPOSE 8788
CMD ["node", "dist/index.js"]
