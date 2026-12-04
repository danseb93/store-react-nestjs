FROM node:22-alpine

WORKDIR /app

ENV NODE_ENV=development

COPY package*.json ./

RUN npm ci

COPY . .

EXPOSE 5173

CMD ["sh", "-c", "case \"${NODE_ENV:-development}\" in development) npm run dev -- --host 0.0.0.0 --port 5173 --strictPort ;; production) npm run build && npm run preview -- --host 0.0.0.0 --port 5173 --strictPort ;; *) printf \"Error: NODE_ENV must be 'development' or 'production'; got '%s'.\\n\" \"$NODE_ENV\" >&2; exit 1 ;; esac"]