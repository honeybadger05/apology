// Personalise the messages below however you like.
const MESSAGES = [
  "Hey cutiee...",
  "I know you're upset.",
  "I messed up, and I’m really sorry.",
  "It probably gives u the feeling that I don't care abt you or your interests.",
  "And that I only want other things but that's not true.",
  "You matter so much to me.",
  "I want to and will do better.",
  "I won't let you find rando mofos, ur mine I can't let you go.",
  "I need you in my life. Will you forgive me?"
];

const $ = (id) => document.getElementById(id);
const screens = ["intro-screen", "message-screen", "question-screen", "final-screen"];
let currentStep = 0;
let typingTimer = null;
let heartTimer = null;

function showScreen(id) {
  screens.forEach(screen => $(screen).classList.toggle("hidden", screen !== id));
  // Re-trigger the gentle entrance animation.
  const panel = $(id);
  panel.style.animation = "none";
  requestAnimationFrame(() => panel.style.animation = "");
}

function typeMessage(message) {
  clearInterval(typingTimer);
  const target = $("message-text");
  target.textContent = "";
  let index = 0;
  $("next-button").disabled = true;
  $("next-button").style.opacity = ".65";

  typingTimer = setInterval(() => {
    target.textContent += message[index] || "";
    index++;
    if (index >= message.length) {
      clearInterval(typingTimer);
      $("next-button").disabled = false;
      $("next-button").style.opacity = "1";
    }
  }, 27);
}

function updateMessage() {
  $("step-label").textContent = currentStep === MESSAGES.length - 1 ? "THE QUESTION" : "A NOTE FOR YOU";
  $("step-count").textContent = `${currentStep + 1} / ${MESSAGES.length}`;
  $("progress-fill").style.width = `${((currentStep + 1) / MESSAGES.length) * 100}%`;
  $("message-icon").textContent = ["💗", "🌷", "🥺", "💌", "♡", "🫶", "✨", "😤", "💞"][currentStep];
  $("next-button").innerHTML = currentStep === MESSAGES.length - 1 ? "Ask me something <span>♡</span>" : "Next <span>→</span>";
  typeMessage(MESSAGES[currentStep]);
}

function startLetter() {
  const music = $("bg-music");
music.volume = 0.35;
music.play();
  $("envelope").classList.add("open");
  $("open-button").disabled = true;
  setTimeout(() => {
    showScreen("message-screen");
    updateMessage();
  }, 650);
}

$("open-button").addEventListener("click", startLetter);
$("envelope").addEventListener("click", startLetter);
$("envelope").addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") startLetter();
});

$("next-button").addEventListener("click", () => {
  if ($("next-button").disabled) return;
  if (currentStep < MESSAGES.length - 1) {
    currentStep++;
    updateMessage();
  } else {
    showScreen("question-screen");
  }
});

const noButton = $("no-button");
const choiceArea = document.querySelector(".choice-area");
let dodges = 0;
let lastDodge = 0;

function dodgeNoButton() {
  const now = Date.now();
  // Prevent a flood of repeated pointer events from making the button jitter.
  if (now - lastDodge < 180) return;
  lastDodge = now;
  dodges++;

  const areaRect = choiceArea.getBoundingClientRect();
  const buttonRect = noButton.getBoundingClientRect();
  const yesRect = $("yes-button").getBoundingClientRect();

  const padding = 8;
  const maxX = Math.max(padding, areaRect.width - buttonRect.width - padding);
  const maxY = Math.max(padding, areaRect.height - buttonRect.height - padding);

  // Pick a spot that is not right beside the Yes button.
  let x = padding;
  let y = padding;
  for (let attempt = 0; attempt < 25; attempt++) {
    x = padding + Math.random() * Math.max(0, maxX - padding);
    y = padding + Math.random() * Math.max(0, maxY - padding);
    const candidateCenterX = areaRect.left + x + buttonRect.width / 2;
    const candidateCenterY = areaRect.top + y + buttonRect.height / 2;
    const yesCenterX = yesRect.left + yesRect.width / 2;
    const yesCenterY = yesRect.top + yesRect.height / 2;
    if (Math.hypot(candidateCenterX - yesCenterX, candidateCenterY - yesCenterY) > 115) break;
  }

  noButton.style.position = "absolute";
  noButton.style.left = `${x}px`;
  noButton.style.top = `${y}px`;
  noButton.style.transform = "none";

  $("no-hint").textContent =
    ["Hehe, too slow! 🙈", "Nope, not happening.", "That button has places to be 💨", "Just choose the cute pink one. 💗"][Math.min(dodges - 1, 3)];
}

// Run away as the pointer approaches, before it reaches the button.
choiceArea.addEventListener("pointermove", (event) => {
  const rect = noButton.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  if (Math.hypot(event.clientX - centerX, event.clientY - centerY) < 105) {
    dodgeNoButton();
  }
});

// On touch screens, move immediately on touch so the tap never activates it.
noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  dodgeNoButton();
});
noButton.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dodgeNoButton();
});
noButton.addEventListener("focus", dodgeNoButton);
noButton.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    dodgeNoButton();
  }
});
$("yes-button").addEventListener("click", () => {
  clearInterval(typingTimer);
  showScreen("final-screen");
  launchConfetti();
});

$("restart-button").addEventListener("click", () => {
  currentStep = 0;
  dodges = 0;
  noButton.style.left = "0px";
  noButton.style.top = "0px";
  $("no-hint").textContent = "The little button is feeling shy.";
  $("open-button").disabled = false;
  $("envelope").classList.remove("open");
  showScreen("intro-screen");
});

function createHeart() {
  const heart = document.createElement("span");
  heart.className = "floating-heart";
  heart.textContent = Math.random() > .25 ? "♥" : "♡";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.fontSize = `${12 + Math.random() * 20}px`;
  heart.style.animationDuration = `${7 + Math.random() * 7}s`;
  heart.style.animationDelay = `${Math.random() * 1.5}s`;
  $("heart-field").appendChild(heart);
  setTimeout(() => heart.remove(), 16000);
}

function launchConfetti() {
  const symbols = ["♥", "♡", "✦", "✧", "💕"];
  for (let i = 0; i < 48; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.color = ["#e95d83", "#f3a6bb", "#c985a0", "#f6c5d3"][Math.floor(Math.random() * 4)];
    piece.style.fontSize = `${12 + Math.random() * 18}px`;
    piece.style.animationDelay = `${Math.random() * 1.1}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4500);
  }
}

createHeart();
heartTimer = setInterval(createHeart, 650);
