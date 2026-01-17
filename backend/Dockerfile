FROM node:20

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm install

COPY backend ./backend
COPY frontend ./frontend

WORKDIR /app/backend

EXPOSE 8000
CMD ["npm", "start"]
