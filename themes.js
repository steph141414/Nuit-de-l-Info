const ThemeManager = {
  storageKey: "casino_active_theme",
  interval: null,

  getActiveTheme() {
    return localStorage.getItem(this.storageKey) || "none";
  },

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  },

  startSnow() {
    this.stop();
    this.interval = setInterval(() => {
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
  },

  startFireworks() {
    this.stop();
    const colors = ["#ff0055", "#ffd166", "#00f5d4", "#ff9f1c", "#ffffff", "#b5179e"];

    this.interval = setInterval(() => {
      const centerX = Math.random() * 80 + 10;
      const centerY = Math.random() * 50 + 10;
      const color = colors[Math.floor(Math.random() * colors.length)];

      for (let i = 0; i < 24; i++) {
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
  },

  apply() {
    const theme = this.getActiveTheme();
    this.stop();
    if (theme === "christmas") this.startSnow();
    if (theme === "newyear") this.startFireworks();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  ThemeManager.apply();
});

