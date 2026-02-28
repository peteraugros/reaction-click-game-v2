const socket = io();

const message = document.getElementById("message");
const btn = document.getElementById("reactionBtn");
const scoreboard = document.getElementById("scoreboard");
const comment = document.getElementById("comment");

let myId;

socket.on("connect", () => {
  myId = socket.id;
});

socket.on("message", (msg) => {
  message.textContent = msg;
});

socket.on("showButton", (position) => {
  btn.style.display = "block";
  btn.style.top = position.top;
  btn.style.left = position.left;
  message.textContent = "CLICK IT!";
});

socket.on("hideButton", () => {
  btn.style.display = "none";
});

socket.on("roundWinner", (data) => {
  btn.style.display = "none";

  const ids = Object.keys(data.scores);
  const p1 = data.scores[ids[0]] || 0;
  const p2 = data.scores[ids[1]] || 0;

  scoreboard.textContent = `Score: ${p1} - ${p2}`;
  comment.textContent = data.comment;

  if (data.winner === myId) {
    message.textContent = "YOU WON THIS ROUND!";
  } else {
    message.textContent = "You lost this round!";
  }
});

socket.on("champion", (id) => {
  if (id === myId) {
    message.textContent = "🏆 YOU ARE THE CHAMPION!";
  } else {
    message.textContent = "💀 You have been defeated.";
  }
});
  
btn.addEventListener("click", () => {
  socket.emit("clicked");
});