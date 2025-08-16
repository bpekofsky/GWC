// THE CAVE GAME
var canvas, ctx;
var player = {x: 400, y: 300};
var candle = 100;
var time = 0;
var gameRunning = false;
var gameOver = false;
var drops = [];
var winds = [];
var rocks = [{x: 200, y: 200}, {x: 500, y: 300}];
var keys = {w: false, a: false, s: false, d: false};
var lastTime = 0;
function init() {
  canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  canvas.style.background = 'black';
  canvas.style.display = 'block';
  canvas.style.margin = '20px auto';
  document.body.appendChild(canvas);
  ctx = canvas.getContext('2d');

  // Keyboard controls
  document.addEventListener('keydown', function(e) {
    var key = e.key.toLowerCase();

    if (key === 'w') keys.w = true;
    if (key === 'a') keys.a = true;
    if (key === 's') keys.s = true;
    if (key === 'd') keys.d = true;

    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      if (!gameRunning && !gameOver) {
        startGame();
      } else if (gameOver) {
        restartGame();
      }
    }
  });

  document.addEventListener('keyup', function(e) {
    var key = e.key.toLowerCase();
    if (key === 'w') keys.w = false;
    if (key === 'a') keys.a = false;
    if (key === 's') keys.s = false;
    if (key === 'd') keys.d = false;
  });

  drawStartScreen();
}
function startGame() {
  gameRunning = true;
  gameOver = false;
  lastTime = performance.now();
  gameLoop();
}
function restartGame() {
  player = {x: 400, y: 300};
  candle = 100;
  time = 0;
  drops = [];
  winds = [];
  rocks = [{x: 200, y: 200}, {x: 500, y: 300}];
  gameOver = false;
  gameRunning = true;
  lastTime = performance.now();
  gameLoop();
}
function gameLoop() {
  var currentTime = performance.now();
  var dt = (currentTime - lastTime) / 1000;
  lastTime = currentTime;

  if (gameRunning && !gameOver) {
    updateGame(dt);
    drawGame();
    requestAnimationFrame(gameLoop);
  }
}
function updateGame(dt) {
  // Move player
  if (keys.w) player.y -= 200 * dt;
  if (keys.s) player.y += 200 * dt;
  if (keys.a) player.x -= 200 * dt;
  if (keys.d) player.x += 200 * dt;

  // Keep on screen
  if (player.x < 20) player.x = 20;
  if (player.x > 780) player.x = 780;
  if (player.y < 20) player.y = 20;
  if (player.y > 580) player.y = 580;

  // Burn fuel
  candle -= dt * 2;
  if (candle <= 0) {
    gameRunning = false;
    gameOver = true;
    drawGameOver();
    return;
  }

  // Spawn stuff
  if (Math.random() < 0.01) {
    drops.push({x: Math.random() * 800, y: 0});
  }

  if (Math.random() < 0.005) {
    winds.push({x: Math.random() * 700, y: Math.random() * 400, time: 0});
  }

  // Update drops
  for (var i = drops.length - 1; i >= 0; i--) {
    drops[i].y += 300 * dt;

    if (Math.abs(drops[i].x - player.x) < 20 && Math.abs(drops[i].y - player.y) < 20) {
      gameRunning = false;
      gameOver = true;
      drawGameOver();
      return;
    }

    if (drops[i].y > 650) {
      drops.splice(i, 1);
    }
  }

  // Update wind
  for (var i = winds.length - 1; i >= 0; i--) {
    winds[i].time += dt;

    if (Math.abs(winds[i].x - player.x) < 50 && Math.abs(winds[i].y - player.y) < 30) {
      candle -= 20;
      winds.splice(i, 1);
      continue;
    }

    if (winds[i].time > 3) {
      winds.splice(i, 1);
    }
  }

  // Check rocks
  for (var i = rocks.length - 1; i >= 0; i--) {
    if (Math.abs(rocks[i].x - player.x) < 30 && Math.abs(rocks[i].y - player.y) < 30) {
      candle = Math.min(100, candle + 40);
      rocks.splice(i, 1);
    }
  }

  time += dt;
}
function drawStartScreen() {
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, 800, 600);

  ctx.fillStyle = 'gray';
  ctx.fillRect(250, 200, 300, 200);

  ctx.fillStyle = 'orange';
  ctx.font = '32px Arial';
  ctx.fillText('Cave Game', 300, 250);

  ctx.fillStyle = 'white';
  ctx.font = '16px Arial';
  ctx.fillText('WASD = move', 340, 290);
  ctx.fillText('Avoid water drops', 320, 320);
  ctx.fillText('Press SPACE to start', 310, 350);
}
function drawGameOver() {
  ctx.fillStyle = 'darkred';
  ctx.fillRect(250, 200, 300, 200);

  ctx.fillStyle = 'white';
  ctx.font = '28px Arial';
  ctx.fillText('Game Over!', 300, 250);

  ctx.font = '16px Arial';
  ctx.fillText('Time: ' + Math.floor(time) + 's', 340, 290);
  ctx.fillText('Press SPACE to restart', 300, 330);
}
function drawGame() {
  // Clear
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, 800, 600);

  // Player
  ctx.fillStyle = 'blue';
  ctx.fillRect(player.x - 10, player.y - 10, 20, 20);

  // Candle
  if (candle > 0) {
    ctx.fillStyle = 'brown';
    ctx.fillRect(player.x - 3, player.y - 25, 6, 15);
    ctx.fillStyle = 'orange';
    ctx.beginPath();
    ctx.arc(player.x, player.y - 30, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fuel bar
  ctx.fillStyle = 'black';
  ctx.fillRect(player.x - 25, player.y + 15, 50, 6);
  ctx.fillStyle = candle > 30 ? 'green' : 'red';
  ctx.fillRect(player.x - 25, player.y + 15, 50 * (candle / 100), 6);

  // Drops
  ctx.fillStyle = 'cyan';
  for (var i = 0; i < drops.length; i++) {
    ctx.beginPath();
    ctx.arc(drops[i].x, drops[i].y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wind
  ctx.fillStyle = 'rgba(173,216,230,0.5)';
  for (var i = 0; i < winds.length; i++) {
    ctx.fillRect(winds[i].x, winds[i].y, 100, 60);
  }

  // Rocks
  ctx.fillStyle = 'red';
  for (var i = 0; i < rocks.length; i++) {
    ctx.beginPath();
    ctx.arc(rocks[i].x, rocks[i].y, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  // Time
  ctx.fillStyle = 'white';
  ctx.font = '18px Arial';
  ctx.fillText('Time: ' + Math.floor(time), 10, 30);
  ctx.fillText('Fuel: ' + Math.floor(candle), 10, 55);
}
window.onload = init;