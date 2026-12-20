FROM node:22-alpine
WORKDIR /app
RUN addgroup -S verdictci && adduser -S verdictci -G verdictci
COPY --chown=verdictci:verdictci . .
USER verdictci
CMD ["node", "src/index.ts"]
