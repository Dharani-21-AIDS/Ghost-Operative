(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const CONFIG = {
    width: canvas.width,
    height: canvas.height,
    gridSize: 40,
    playerSpeed: 220,
    playerRadius: 14,
  };

  const state = {
    lastTime: 0,
    elapsed: 0,
    keys: new Set(),
    mouse: {
      x: CONFIG.width / 2,
      y: CONFIG.height / 2,
    },
    player: {
      x: CONFIG.width / 2,
      y: CONFIG.height / 2,
      angle: 0,
      radius: CONFIG.playerRadius,
      speed: CONFIG.playerSpeed,
    },
  };

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    state.keys.add(key);
  }

  function handleKeyUp(event) {
    state.keys.delete(event.key.toLowerCase());
  }

  function handleMouseMove(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    state.mouse.x = (event.clientX - rect.left) * scaleX;
    state.mouse.y = (event.clientY - rect.top) * scaleY;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function update(dt) {
    state.elapsed += dt;

    let moveX = 0;
    let moveY = 0;

    if (state.keys.has("w") || state.keys.has("arrowup")) moveY -= 1;
    if (state.keys.has("s") || state.keys.has("arrowdown")) moveY += 1;
    if (state.keys.has("a") || state.keys.has("arrowleft")) moveX -= 1;
    if (state.keys.has("d") || state.keys.has("arrowright")) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
      const length = Math.hypot(moveX, moveY);
      moveX /= length;
      moveY /= length;
    }

    const { player } = state;
    player.x += moveX * player.speed * dt;
    player.y += moveY * player.speed * dt;

    player.x = clamp(player.x, player.radius, CONFIG.width - player.radius);
    player.y = clamp(player.y, player.radius, CONFIG.height - player.radius);

    player.angle = Math.atan2(state.mouse.y - player.y, state.mouse.x - player.x);
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(30, 41, 59, 0.55)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= CONFIG.width; x += CONFIG.gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONFIG.height);
      ctx.stroke();
    }

    for (let y = 0; y <= CONFIG.height; y += CONFIG.gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.width, y);
      ctx.stroke();
    }
  }

  function drawVisionCone(player) {
    const coneLength = 190;
    const halfSpread = Math.PI / 7;

    const gradient = ctx.createRadialGradient(
      player.x,
      player.y,
      player.radius,
      player.x,
      player.y,
      coneLength
    );
    gradient.addColorStop(0, "rgba(0, 229, 255, 0.22)");
    gradient.addColorStop(1, "rgba(0, 229, 255, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.arc(
      player.x,
      player.y,
      coneLength,
      player.angle - halfSpread,
      player.angle + halfSpread
    );
    ctx.closePath();
    ctx.fill();
  }

  function drawPlayer(player) {
    drawVisionCone(player);

    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);

    // Outer tactical ring
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Forward visor / direction indicator
    ctx.fillStyle = "#00e5ff";
    ctx.beginPath();
    ctx.moveTo(player.radius + 5, 0);
    ctx.lineTo(4, -6);
    ctx.lineTo(4, 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawHUD() {
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 16px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("GHOST OPERATIVE", 20, 32);

    ctx.fillStyle = "#64748b";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("WASD / Arrows: Move   |   Mouse: Aim", 20, 52);

    // Status indicator
    const pulse = 0.55 + 0.45 * Math.sin(state.elapsed * 3);
    ctx.fillStyle = `rgba(0, 229, 255, ${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(CONFIG.width - 92, 27, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText("ONLINE", CONFIG.width - 80, 31);
  }

  function render() {
    ctx.fillStyle = "#0d131c";
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

    drawGrid();
    drawPlayer(state.player);
    drawHUD();
  }

  function gameLoop(timestamp) {
    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    const dt = Math.min((timestamp - state.lastTime) / 1000, 0.05);
    state.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
  }

  function init() {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("mousemove", handleMouseMove);
    requestAnimationFrame(gameLoop);
  }

  init();
})();
