const wheel = document.getElementById("wheel");
const spinBtn = document.getElementById("spin-btn");
const resultText = document.getElementById("result");

const numbers = [
    0, 1, 2, 3, 4, 67, 5, 6, 7, 8
];

const sliceAngle = 360 / numbers.length;
let currentRotation = 0;

function buildWheel() {
    const gradientParts = [];

    numbers.forEach((num, index) => {
        let color = "#111111";
        if (num === 0) color = "#008000";
        else if (index % 2 === 1 && num !== 67) color = "#d62828";
        else if (num === 67) color = "#FFD700"

        const startDeg = index * sliceAngle;
        const endDeg = (index + 1) * sliceAngle;
        gradientParts.push(`${color} ${startDeg}deg ${endDeg}deg`);

        const label = document.createElement("div");
        label.className = "number-label";
        label.textContent = num;
        label.style.transform = "translateX(-50%) rotate(" + (startDeg + sliceAngle / 2) + "deg)";
        wheel.appendChild(label);
  });

  wheel.style.background = `conic-gradient(${gradientParts.join(", ")})`;
}

function spinWheel() {
    if (spinBtn.disabled) return;    playSound("spin");
    spinBtn.disabled = true;
    resultText.textContent = "Les jeux sont faits...";

    const extraSpins = 360 * (5 + Math.floor(Math.random() * 4));
    const randomAngle = Math.floor(Math.random() * 360);
    currentRotation += extraSpins + randomAngle;

    wheel.style.transform = "rotate(" + currentRotation + "deg)";  

setTimeout(() => {

    sounds.spin.pause();
    sounds.spin.currentTime = 0;

    const normalizedAngle = (360 - (currentRotation % 360)) % 360;
    const winningIndex = Math.floor(normalizedAngle / sliceAngle);
    const winningNumber = numbers[winningIndex];

    let messageGain = "";

    if (winningNumber === 67) {
        playSound("megajackpot");
        launchConfetti(300);
        const currentScore = ScoreManager.getScore();
        ScoreManager.addPoints(currentScore);
        messageGain = "SCORE DOUBLÉ (x2) !";
    } else if (winningNumber === 0) {
        playSound("jackpot");
        launchConfetti(80);
        ScoreManager.addPoints(20);
        messageGain = "+20 pts !";
    } else {
        playSound("win");
        launchConfetti(80);
        ScoreManager.addPoints(winningNumber);
        messageGain = "+" + winningNumber + " pts !";
    }

    const colorName = winningNumber === 67 ? "SIX SEVEN" : winningNumber === 0 ? "Vert" : (winningIndex % 2 === 1 ? "Rouge" : "Noir");
    resultText.textContent = "Numéro gagnant : " + winningNumber + " (" + colorName + ") — " + messageGain;
    spinBtn.disabled = false;
  }, 2750);
};
spinBtn.addEventListener("click", spinWheel);

document.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    const isModalOpen =
      (soundModal && soundModal.style.display !== "none") ||
      ((shopDrawer && shopDrawer.classList.contains("open")));

    if (isModalOpen) return;

    event.preventDefault();
    spinWheel();
  }
});

function launchConfetti(num_confetti) {
    const colors = ["#ffd166", "#d62828", "#2a9d8f", "#ffffff", "#FFD700"];

    for (let i = 0; i < num_confetti; i++) {
        const confetti = document.createElement("div");
        confetti.className = "confetti";

        confetti.style.left = Math.random() * 100 + "vw";
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.width = (Math.random() * 8 + 6) + "px";
        confetti.style.height = (Math.random() * 8 + 6) + "px";
        confetti.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";

        const duration = Math.random() * 2 + 2;
        confetti.style.animationDuration = duration + "s";
        confetti.style.animationDelay = Math.random() * 0.4 + "s";

        document.body.appendChild(confetti);

        setTimeout(() => {
        confetti.remove();
        }, (duration + 0.5) * 1000);
    }
}

buildWheel();

/* ------------------------- Partie son ------------------------------- */

const sounds = {
    spin: new Audio("sounds/spin.mp3"),
    win: new Audio("sounds/win.mp3"),
    jackpot: new Audio("sounds/jackpot.mp3"),
    megajackpot: new Audio("sounds/megajackpot.mp3")
};

let soundEnabled = false;

const soundModal = document.getElementById("sound-modal");
const enableSoundBtn = document.getElementById("enable-sound-btn");
const muteSoundBtn = document.getElementById("mute-sound-btn");
const toggleSoundBtn = document.getElementById("toggle-sound-btn");

function playSound(name) {
    if (!soundEnabled || !sounds[name]) return;
    sounds[name].currentTime = 0;
    sounds[name].play().catch((err) => console.warn("Lecture bloquée :", err));
}

if (enableSoundBtn) {
    enableSoundBtn.addEventListener("click", () => {
        soundEnabled = true;
        if (toggleSoundBtn) toggleSoundBtn.textContent = "🔊";
        if (soundModal) soundModal.style.display = "none";

        Object.values(sounds).forEach((audio) => {
        audio.muted = true;
        audio.play().then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.muted = false;
        }).catch(() => {});
        });
    });
}

if (muteSoundBtn) {
    muteSoundBtn.addEventListener("click", () => {
        soundEnabled = false;
        if (toggleSoundBtn) toggleSoundBtn.textContent = "🔇";
        if (soundModal) soundModal.style.display = "none";
    });
}

if (toggleSoundBtn) {
    toggleSoundBtn.addEventListener("click", () => {
        soundEnabled = !soundEnabled;
        toggleSoundBtn.textContent = soundEnabled ? "🔊" : "🔇";
    });
}

/* ------------------------- Partie Shop & Thèmes ------------------------------- */
const shopDrawer = document.getElementById("shop-drawer");
const openShopBtn = document.getElementById("open-shop-btn");
const closeShopBtn = document.getElementById("close-shop-btn");
const themeButtons = document.querySelectorAll(".buy-btn");

let unlockedThemes = JSON.parse(sessionStorage.getItem("casino_unlocked_themes")) || {};
let activeTheme = sessionStorage.getItem("casino_active_theme") || "none";
let themeInterval = null;

function stopThemeEffects() {
  if (themeInterval) {
    clearInterval(themeInterval);
    themeInterval = null;
  }
}

function startSnow() {
  stopThemeEffects();
  themeInterval = setInterval(() => {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    flake.textContent = "❄";
    flake.style.left = Math.random() * 100 + "vw";
    flake.style.fontSize = (Math.random() * 14 + 10) + "px";
    flake.style.opacity = Math.random() * 0.7 + 0.3;

    const duration = Math.random() * 3 + 3;
    flake.style.animationDuration = duration + "s";

    document.body.appendChild(flake);
    setTimeout(() => flake.remove(), duration * 1000);
  }, 200);
}

function startFireworks() {
  stopThemeEffects();
  const colors = ["#ff0055", "#ffd166", "#00f5d4", "#ff9f1c", "#ffffff", "#b5179e"];

  themeInterval = setInterval(() => {
    const centerX = Math.random() * 80 + 10
    const centerY = Math.random() * 50 + 10; 
    const color = colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 48; i++) {
      const spark = document.createElement("div");
      spark.className = "firework-particle";
      spark.style.left = centerX + "vw";
      spark.style.top = centerY + "vh";
      spark.style.backgroundColor = color;
      spark.style.boxShadow = "0 0 6px " + color;

      const angle = (Math.PI * 2 * i) / 24;
      const distance = Math.random() * 90 + 40;
      spark.style.setProperty("--dx", Math.cos(angle) * distance + "px");
      spark.style.setProperty("--dy", Math.sin(angle) * distance + "px");

      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 1000);
    }
  }, 1200);
}

function updateThemeState() {
  stopThemeEffects();
  if (activeTheme === "christmas") startSnow();
  if (activeTheme === "newyear") startFireworks();

  themeButtons.forEach((btn) => {
    const theme = btn.dataset.theme;
    const cost = btn.dataset.cost;

    btn.classList.remove("active-theme");
    if (activeTheme === theme) {
      btn.textContent = "Actif ✓";
      btn.classList.add("active-theme");
    } else if (unlockedThemes[theme]) {
      btn.textContent = "Activer";
    } else {
      btn.textContent = cost + " pts";
    }
  });
}

if (openShopBtn) {
  openShopBtn.addEventListener("click", () => shopDrawer.classList.add("open"));
}

if (closeShopBtn) {
  closeShopBtn.addEventListener("click", () => shopDrawer.classList.remove("open"));
}

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const theme = btn.dataset.theme;
    const cost = Number(btn.dataset.cost);

    if (unlockedThemes[theme]) {
      activeTheme = (activeTheme === theme) ? "none" : theme;
      sessionStorage.setItem("casino_active_theme", activeTheme);
      updateThemeState();
      return;
    }

    if (ScoreManager.getScore() >= cost) {
      ScoreManager.addPoints(-cost);
      unlockedThemes[theme] = true;
      activeTheme = theme;
      sessionStorage.setItem("casino_unlocked_themes", JSON.stringify(unlockedThemes));
      sessionStorage.setItem("casino_active_theme", activeTheme);
      playSound("win");
      updateThemeState();
    } else {
      alert("Pas assez de points !");
    }
  });
});

updateThemeState();