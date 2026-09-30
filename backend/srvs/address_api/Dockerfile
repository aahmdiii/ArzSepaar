FROM node:20.11.1-bookworm-slim

# Setting up the work directory and varialbles
ENV NODE_ENV production
ENV PORT 80
WORKDIR /code

# Copying and install packages
COPY package.json ./
RUN npm install
COPY app.js ./

# Starting our application
CMD [ "npm", "start"]

# Exposing server port
EXPOSE 80
