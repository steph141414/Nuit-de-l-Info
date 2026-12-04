/* =========================================================
   Cyber Escape Challenge – Opération Mémoire 2046
   Les réponses ne sont jamais stockées en clair :
   on compare le SHA-256 de la saisie (trim + majuscules).
   ========================================================= */

const HASHES = {
  tech:  "afcbd832f42e36fb086363789b438948fab1762e725638c28991e4d4e4768db5",
  med:   "c7b4e25325d39f78b80dbd0e94fbb7c9fba1c574669cec6c44a4478b0779f462",
  art:   "19db20c9c06b3e94ac99370bf364f4a57bc1105c2be1b426118f129efa69de23",
  vault: "a21971bbccf01472e81a0456a049ad95ee12ad39be9d07a0d018e496808db81e"
};
const ROOMS = ["tech", "med", "art"];
const STORE = "ce2046";

/* ---------- état ---------- */
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
let state = Object.assign({ solved: {}, frags: {}, fails: {}, start: null, end: null }, load());
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

async function sha256(txt) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(txt.trim().toUpperCase()));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function typeLines(el, lines, speed = 18) {
  el.innerHTML = "";
  let i = 0;
  return new Promise(res => {
    (function next() {
      if (i >= lines.length) { el.insertAdjacentHTML("beforeend", '<span class="cursor">&nbsp;</span>'); return res(); }
      const [txt, cls] = Array.isArray(lines[i]) ? lines[i] : [lines[i], ""];
      const span = document.createElement("span");
      if (cls) span.className = cls;
      el.appendChild(span);
      let j = 0;
      (function ch() {
        span.textContent = txt.slice(0, ++j);
        if (j < txt.length) setTimeout(ch, speed);
        else { el.appendChild(document.createTextNode("\n")); i++; setTimeout(next, 120); }
      })();
    })();
  });
}

function getCookie(name) {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}

/* ---------- navigation ---------- */
function show(id) {
  $$(".view").forEach(v => v.classList.remove("active"));
  const v = $("#view-" + id);
  v.classList.add("active");
  const h = v.querySelector("h1,h2");
  if (h) { h.setAttribute("tabindex", "-1"); h.focus(); }
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (id === "tech") initTech();
}

/* ---------- rendu global ---------- */
function render() {
  const n = ROOMS.filter(r => state.solved[r]).length;
  $("#bar-fill").style.width = (n / 3 * 100) + "%";
  $("#progress-txt").textContent = n + "/3";
  ROOMS.forEach(r => {
    const done = !!state.solved[r];
    $(`.room[data-room="${r}"]`).classList.toggle("solved", done);
    $("#state-" + r).textContent = done ? "✅ Fragment : " + state.frags[r] : "🔒 Verrouillée";
    $("#view-" + r).classList.toggle("solved-room", done);
  });
  const vault = $("#room-vault");
  vault.disabled = n < 3;
  $("#state-vault").textContent = state.solved.vault ? "✅ Ouvert" : (n < 3 ? "Nécessite 3 fragments" : "🔓 Prêt à ouvrir");
  $("#frag-list").textContent = ROOMS.map(r => `[ ${state.frags[r] || "???"} ]`).join(" ");
  $$(".hint").forEach(h => {
    const room = h.closest(".view").id.replace("view-", "");
    h.setAttribute("aria-disabled", (state.fails[room] || 0) < 2 ? "true" : "false");
  });
}

/* ---------- intro ---------- */
async function intro() {
  await typeLines($("#intro-term"), [
    "> connexion au réseau du Musée 2046...",
    ["> ERREUR : intrusion détectée [MNEMOSYNE-X]", "err"],
    ["> 3 salles chiffrées · souvenirs du futur en cours d'effacement", "err"],
    "> protocole de restauration manuelle disponible.",
    ["> Agent, la mémoire de l'Humanité compte sur toi.", "ok"]
  ]);
}

/* ---------- salle 1 : web (cookie) ---------- */
function initTech() {
  if (!getCookie("role")) document.cookie = "role=visiteur; path=/; SameSite=Lax";
  if (!$("#tech-term").textContent) {
    typeLines($("#tech-term"), [
      "Q-HOME CONTROL TERMINAL v4.2 (c) 2038",
      ["Session : visiteur · niveau d'accès insuffisant", "err"]
    ]);
  }
}

$("#btn-tech-access").addEventListener("click", () => {
  const role = getCookie("role");
  const t = $("#tech-term");
  if (role === "conservateur") {
    typeLines(t, [
      "> authentification... rôle = conservateur",
      ["> ACCÈS AUTORISÉ", "ok"],
      "> déchiffrement du journal de bord...",
      ["> Fragment n°1 : " + atob("UVVBTlRVTQ=="), "ok"]
    ]);
  } else {
    typeLines(t, [
      `> authentification... rôle = ${role || "inconnu"}`,
      ["> ACCÈS REFUSÉ · réservé au conservateur", "err"]
    ]);
  }
});

/* ---------- validation des réponses ---------- */
$$("form.answer").forEach(form => {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const room = form.dataset.room;
    const input = form.querySelector("input");
    const fb = form.querySelector(".feedback");
    const val = input.value;
    if (!val.trim()) return;

    if ((await sha256(val)) === HASHES[room]) {
      state.solved[room] = true;
      if (room !== "vault") state.frags[room] = val.trim().toUpperCase();
      fb.className = "feedback ok";
      fb.textContent = room === "vault" ? "✔ Coffre déverrouillé !" : "✔ Fragment validé ! La salle est restaurée.";
      save(); render();
      if (room === "vault") return openVault();
      if (ROOMS.every(r => state.solved[r])) fb.textContent += " Le Coffre des Archives est accessible.";
    } else {
      state.fails[room] = (state.fails[room] || 0) + 1;
      fb.className = "feedback ko";
      fb.textContent = `✖ Incorrect (tentative ${state.fails[room]}).` + (state.fails[room] >= 2 && room !== "vault" ? " Un indice est disponible." : "");
      form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
      save(); render();
    }
  });
});

/* indices verrouillés avant 2 échecs */
$$(".hint summary").forEach(s => s.addEventListener("click", e => {
  if (s.parentElement.getAttribute("aria-disabled") === "true") {
    e.preventDefault();
    s.textContent = "Indice verrouillé — encore un effort (2 échecs requis)";
    setTimeout(() => (s.textContent = "Indice (après 2 échecs)"), 1800);
  }
}));

/* ---------- coffre & victoire ---------- */
function fmt(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}

function openVault() {
  if (!state.end) { state.end = Date.now(); save(); }
  $("#vault-door").classList.add("open");
  setTimeout(() => {
    show("win");
    $("#win-time").textContent = state.start ? fmt(state.end - state.start) : "—";
    typeLines($("#win-term"), [
      "> injection du flag NDI{...} dans le noyau MNEMOSYNE-X",
      ["> MNEMOSYNE-X neutralisée", "ok"],
      "> restauration des salles : Technologie ✔ Médecine ✔ Art ✔",
      ["> Les souvenirs du futur sont sauvés.", "ok"]
    ]);
  }, 1600);
}

/* ---------- événements ---------- */
$("#btn-start").addEventListener("click", () => {
  if (!state.start) { state.start = Date.now(); save(); }
  show("hub");
});
$$(".room").forEach(b => b.addEventListener("click", () => show(b.dataset.room)));
$$(".back").forEach(b => b.addEventListener("click", () => show("hub")));
$("#btn-back-hub").addEventListener("click", () => show("hub"));
$("#btn-reset").addEventListener("click", () => {
  state = { solved: {}, frags: {}, fails: {}, start: Date.now(), end: null };
  document.cookie = "role=visiteur; path=/; SameSite=Lax";
  $("#tech-term").textContent = "";
  $("#vault-door").classList.remove("open");
  $$(".feedback").forEach(f => { f.textContent = ""; f.className = "feedback"; });
  $$("form.answer input").forEach(i => (i.value = ""));
  save(); render();
});

render();
if (state.start) show("hub"); else intro();
