FROM node:22-alpine
WORKDIR /app
RUN addgroup -S verdictci && adduser -S verdictci -G verdictci
COPY --chown=verdictci:verdictci dist ./dist
COPY --chown=verdictci:verdictci package.json ./package.json
USER verdictci
EXPOSE 8787
CMD ["node", "dist/index.js"]
