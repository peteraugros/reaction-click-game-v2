const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = [];
let scores = {};
let gameActive = false;

const sass = [
  "Too slow grandma 👵",
  "Blink and you lose 😎",
  "That was embarrassing 😂",
  "Are you even trying?",
  "Reflexes of a potato 🥔",
  "Ouch. That hurt.",
  "Speed: 0.5x",
  "You might want more coffee ☕"
];

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  players.push(socket.id);
  scores[socket.id] = 0;

  socket.emit("message", "Waiting for another player...");

  if (players.length === 2) {
    startGame();
  }

  socket.on("clicked", () => {
    if (!gameActive) return;

    gameActive = false;

    scores[socket.id]++;

    const randomSass = sass[Math.floor(Math.random() * sass.length)];

    io.emit("roundWinner", {
      winner: socket.id,
      scores,
      comment: randomSass
    });

    if (scores[socket.id] >= 5) {
      setTimeout(() => {
        io.emit("champion", socket.id);
        resetAll();
      }, 3000);
    } else {
      setTimeout(startGame, 3000);
    }
  });

  socket.on("disconnect", () => {
    resetAll();
  });
});

function startGame() {
  io.emit("message", "Get Ready...");
  gameActive = false;

  const delay = Math.floor(Math.random() * 4000) + 2000;

  setTimeout(() => {
    gameActive = true;

    const position = {
      top: Math.floor(Math.random() * 70) + "%",
      left: Math.floor(Math.random() * 70) + "%"
    };

    io.emit("showButton", position);
  }, delay);
}

function resetAll() {
  players = [];
  scores = {};
  gameActive = false;
  io.emit("hideButton");
  io.emit("message", "Game reset. Refresh to play again.");
}

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running");
});