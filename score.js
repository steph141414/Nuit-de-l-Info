const ScoreManager = {
  storageKey: "global_casino_score",

  getScore() {
    return Number(sessionStorage.getItem(this.storageKey)) || 0;
  },

  addPoints(points) {
    const newScore = Math.max(0, this.getScore() + points);
    sessionStorage.setItem(this.storageKey, newScore);
    this.updateDisplay();
    return newScore;
  },

  reset() {
    sessionStorage.setItem(this.storageKey, 0);
    this.updateDisplay();
  },

  updateDisplay() {
    const currentScore = this.getScore();
    document.querySelectorAll(".global-score-value").forEach((el) => {
      el.textContent = currentScore;
    });
  }
};


document.addEventListener("DOMContentLoaded", () => {
  ScoreManager.updateDisplay();
});

window.addEventListener("storage", (event) => {
  if (event.key === ScoreManager.storageKey) {
    ScoreManager.updateDisplay();
  }
});