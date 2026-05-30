FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/agents/package.json ./packages/agents/
COPY packages/workflow/package.json ./packages/workflow/
COPY apps/api/package.json ./apps/api/
RUN npm install --workspace=@ai-os/api
COPY . .
RUN npm run build -w @ai-os/shared && npm run build -w @ai-os/agents && npm run build -w @ai-os/workflow && npm run build -w @ai-os/api

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages ./packages
EXPOSE 3001
CMD ["node", "dist/main.js"]
