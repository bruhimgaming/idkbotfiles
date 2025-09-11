const axios = require("axios");
const io = require("socket.io-client");
const mathjs = require("mathjs");

const socket = io("https://www.windows93.net:8088", {
  forceNew: true,
  transportOptions: {
    polling: {
      extraHeaders: {
        "Accept": "*/*",
        "Accept-Encoding": "identity",
        "Accept-Language": "*",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
        "Origin": "http://www.windows93.net",
        "Referer": "http://www.windows93.net/trollbox/index.php",
        "User-Agent": "Mozilla/5.0"
      }
    }
  }
});

// Join Trollbox
socket.emit("user joined", "idkbot [;]", "blue", "", "");

// ================= GLOBALS =================

// trusted users (homes)
const homes = [
  "d7492df3e82b56c8cf173293e3e517d63c09f7d2da4900541d3b965d6a0b5f03"
];

// banned users (store home IDs, not nicks!)
let bannedUsers = new Set();

// Helper: ban check wrapper
function isBanned(data) {
  if (bannedUsers.has(data.home)) {
    socket.send(`${data.nick}, you are fucking banned from using the bot L bozo loser.`);
    return true;
  }
  return false;
}

// ================= COMMAND FUNCTIONS =================

function c_hello(data) {
  if (isBanned(data)) return;
  socket.send(`Hi i am the epic idkbot, ${data.nick}!`);
}

function c_credits(data) {
  if (isBanned(data)) return;
  socket.send("Owned by bruh and kailando i think, Thanks to Ben for guidance!");
}

function c_time(data) {
  if (isBanned(data)) return;
  socket.send(`Here, ${data.nick} ${data.date}`);
}

function c_say(data) {
  if (isBanned(data)) return;
  let msg = data.msg.slice(5);
  socket.send("\u2062" + msg);
}

function c_fish(data) {
  if (isBanned(data)) return;
  socket.send("*flops like a fish*");
}

function c_help(data) {
  if (isBanned(data)) return;
  socket.send("Help page: https://bruhimgaming.github.io/idkbothelppage/");
}

function c_calc(data) {
  if (isBanned(data)) return;
  let expr = data.msg.slice(6);
  try {
    let result = mathjs.evaluate(expr);
    socket.send("\u2062its " + result);
  } catch {
    socket.send("Please provide a valid equation or i will fucking rape you!");
  }
}

function c_roll(data) {
  if (isBanned(data)) return;
  let num = data.msg.replace(/^;roll /, "");
  if (!num) return socket.send("Please provide a number of sides AHHHHHHHH!");
  if (/^\d+$/.test(num)) {
    let d = Number(num);
    socket.send(`${Math.floor(Math.random() * d) + 1}`);
  } else socket.send("Please provide a valid number AHHHHH!");
}

function c_pasta(data) {
  if (isBanned(data)) return;
  socket.send("https://pngtree.com/freepng/bowl-of-tricolor-pasta-with-vegetables-and-basil-for-italian-food-illustration_21001498.html");
}

function c_room(data) {
  if (isBanned(data)) return;

  const allowed = [
    "d7492df3e82b56c8cf173293e3e517d63c09f7d2da4900541d3b965d6a0b5f03",
    "189b9cf9fd37c950caa6572ded977415659d52795d6fd0dca2172e02545d2dce",
    "5bb8a95fe2e2cbcc9a799d6287c29c0d020eb53f36e263a3e6af44b094dc6504"
  ];

  if (!allowed.includes(data.home)) {
    return socket.send("You can't use this command dumbfuck!");
  }

  let room = data.msg.slice(6);
  socket.send(`/r ${room}`);
}

function c_gokart(data) {
  if (isBanned(data)) return;
  socket.send("gokart".repeat(100));
}

function c_crash(data) {
  if (!homes.includes(data.home)) {
    socket.send("❌ You are not allowed to use this command you cunt!");
    return;
  }

  const crashMessage = `
💥 CRASH INITIATED 💥
Bot triggered by ${data.nick} (home: ${data.home})
=========================
`;
  console.log(crashMessage);
  socket.send("💥 The bot is self-destructing as commanded by the owner AHHHHHHHHH!");
  process.exit(1);
}

// ================= ADMIN COMMANDS =================

function c_ban(data) {
  if (!homes.includes(data.home)) {
    socket.send(`${data.nick}, you don’t have permission to use ;ban you fucking retard.`);
    return;
  }

  let target = data.msg.split(" ")[1];
  if (!target) {
    socket.send("Usage: ;ban <homeID>");
    return;
  }

  bannedUsers.add(target);
  socket.send(`${target} has been banned from using the bot take that loser.`);
}

function c_unban(data) {
  if (!homes.includes(data.home)) {
    socket.send(`${data.nick}, you don’t have permission to use ;unban you fucking 4 year old.`);
    return;
  }

  let target = data.msg.split(" ")[1];
  if (!target) {
    socket.send("Usage: ;unban <homeID>");
    return;
  }

  bannedUsers.delete(target);
  socket.send(`${target} has been unbanned nooo.`);
}

function c_bannedlist(data) {
  if (!homes.includes(data.home)) {
    socket.send(`${data.nick}, you don’t have permission to view banned users, so keep dreaming buddy or have sex with gamma.`);
    return;
  }

  let list = Array.from(bannedUsers).join(", ") || "None";
  socket.send("Banned users: " + list);
}

// ================= COMMAND MAP =================

const commands = new Map([
  [";hello", c_hello],
  [";credits", c_credits],
  [";time", c_time],
  [";say ", c_say],
  [";fish", c_fish],
  [";help", c_help],
  [";calc", c_calc],
  [";pasta", c_pasta],
  [";roll ", c_roll],
  [";room", c_room],
  [";gokart", c_gokart],
  [";crash", c_crash],
  [";ban", c_ban],
  [";unban", c_unban],
  [";bannedlist", c_bannedlist]
]);

// ================= HANDLE MESSAGES =================

socket.on("message", (data) => {
  if (!data || typeof data.msg !== "string") return;

  // Ignore bot's own hidden messages
  if (data.msg.charCodeAt(0) === 0x2062) return;

  for (let [cmd, fn] of commands) {
    if (data.msg.startsWith(cmd)) {
      fn(data, socket);
      break; // only run the first matching command
    }
  }
});


