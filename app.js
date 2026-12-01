document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("canvas-container") || document.getElementById("scene") || document.body;
  let canvas = document.getElementById("gameCanvas") || document.querySelector("canvas");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "gameCanvas";
    container.appendChild(canvas);
  }
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  window.addEventListener("resize", resize);
  resize();

  const startBtn = document.getElementById("startBtn") || document.querySelector("button");
  const restartBtn = document.getElementById("restartBtn");
  const hudEl = document.getElementById("hud");
  const menuEl = document.getElementById("menu");
  const gameoverEl = document.getElementById("gameover");
  const scoreEl = document.getElementById("score");
  const healthEl = document.getElementById("health");
  const bestEl = document.getElementById("best");
  const finalScoreEl = document.getElementById("finalScore");
  const finalBestEl = document.getElementById("finalBest");

  let state = "menu";
  let score = 0;
  let best = Number(localStorage.getItem("marcus_best") || 0);
  let health = 100;
  const player = { x: canvas.width / 2, y: canvas.height - 120, tx: canvas.width / 2, ty: canvas.height - 120, size: 22 };
  const hazards = [];

  function start() {
    state = "playing";
    score = 0;
    health = 100;
    hazards.length = 0;
    if (menuEl) { menuEl.classList.add("hidden"); menuEl.style.display = "none"; }
    if (gameoverEl) { gameoverEl.classList.add("hidden"); gameoverEl.style.display = "none"; }
    if (hudEl) { hudEl.classList.remove("hidden"); hudEl.style.display = "block"; }
    if (bestEl) bestEl.textContent = Math.floor(best);
  }

  function endGame() {
    state = "gameover";
    if (score > best) { best = score; localStorage.setItem("marcus_best", String(Math.floor(best))); }
    if (hudEl) { hudEl.classList.add("hidden"); hudEl.style.display = "none"; }
    if (gameoverEl) { gameoverEl.classList.remove("hidden"); gameoverEl.style.display = "flex"; }
    if (finalScoreEl) finalScoreEl.textContent = Math.floor(score);
    if (finalBestEl) finalBestEl.textContent = Math.floor(best);
  }

  if (startBtn) startBtn.addEventListener("click", start);
  if (restartBtn) restartBtn.addEventListener("click", start);
  window.addEventListener("mousemove", (e) => { if (state === "playing") { player.tx = e.clientX; player.ty = e.clientY; } });
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a") player.tx -= 32;
    if (e.key === "ArrowRight" || e.key === "d") player.tx += 32;
    if (e.key === "ArrowUp" || e.key === "w") player.ty -= 32;
    if (e.key === "ArrowDown" || e.key === "s") player.ty += 32;
  });

  function loop() {
    requestAnimationFrame(loop);
    ctx.fillStyle = "#052e16";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (state !== "playing") return;

    score += 0.2;
    player.x += (player.tx - player.x) * 0.14;
    player.y += (player.ty - player.y) * 0.14;
    if (scoreEl) scoreEl.textContent = Math.floor(score);
    if (healthEl) healthEl.textContent = health + "%";

    if (Math.random() < 0.04) {
      hazards.push({ x: Math.random() * canvas.width, y: -30, r: 18, speed: 2.5 + Math.random() * 3 });
    }

    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fb7185";
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.y += h.speed;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      ctx.fill();
      if (Math.hypot(player.x - h.x, player.y - h.y) < player.size + h.r) {
        health -= 35;
        hazards.splice(i, 1);
        if (health <= 0) { health = 0; endGame(); }
      } else if (h.y > canvas.height + 40) {
        hazards.splice(i, 1);
      }
    }
  }
  loop();
  console.log("Engine ready: " + "Aether Canyon: Sky-Temple Expedition");
});