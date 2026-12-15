FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

COPY backend/package*.json ./backend/

WORKDIR /app/backend

RUN npm install

WORKDIR /app

COPY backend ./backend
COPY python ./python

RUN pip3 install --break-system-packages -r ./python/requirements.txt

EXPOSE 1488

CMD ["node", "backend/server.js"]
