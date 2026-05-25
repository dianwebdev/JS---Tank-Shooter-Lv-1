// =========================
// DEVICE CHECK
// =========================

function isMobile() {
    return window.innerWidth <= 768;
}

// =========================
// CANVAS
// =========================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

// =========================
// UI
// =========================

const scoreText = document.getElementById("scoreText");
const gameOverScreen = document.getElementById("gameOver");

// =========================
// MOBILE CONTROL
// =========================

const joystickArea = document.getElementById("joystickArea");
const joystickStick = document.getElementById("joystickStick");

// =========================
// CONFIG
// =========================

const CONFIG = {

    PLAYER: {
        width: 140,
        height: 140,
        speed: 5
    },

    BULLET: {
        width: 12,
        height: 30,
        speed: 12,
        interval: 150
    },

    MONSTER: {
        width: 100,
        height: 100,
        speed: 4,
        interval: 900
    }

};

// =========================
// ASSETS
// =========================

const tankImg = new Image();
tankImg.src = "tank.png";

const bulletImg = new Image();
bulletImg.src = "fire.png";

const monsterImg = new Image();
monsterImg.src = "enemy.png";

// =========================
// GAME STATE
// =========================

const game = {

    running: true,

    score: 0,

    bullets: [],

    monsters: [],

    player: {

        x: window.innerWidth / 2,

        y: window.innerHeight - 180,

        width: CONFIG.PLAYER.width,
        height: CONFIG.PLAYER.height,

        speed: CONFIG.PLAYER.speed

    }

};

// =========================
// KEYBOARD CONTROL
// =========================

const keys = {};

document.addEventListener("keydown", (e) => {

    keys[e.key.toLowerCase()] = true;

});

document.addEventListener("keyup", (e) => {

    keys[e.key.toLowerCase()] = false;

});

// =========================
// JOYSTICK SYSTEM
// =========================

let joystick = {
    x: 0,
    y: 0
};

let joystickActive = false;

const maxDistance = 40;

// TOUCH START

joystickArea.addEventListener("touchstart", () => {

    joystickActive = true;

}, { passive: false });

// TOUCH MOVE

joystickArea.addEventListener("touchmove", (e) => {

    if (!isMobile()) return;

    if (!joystickActive) return;

    e.preventDefault();

    const touch = e.touches[0];

    const rect = joystickArea.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxDistance) {

        dx = dx / distance * maxDistance;
        dy = dy / distance * maxDistance;

    }

    joystick.x = dx / maxDistance;
    joystick.y = dy / maxDistance;

    joystickStick.style.transform =
        `translate(${dx}px, ${dy}px)`;

}, { passive: false });

// TOUCH END

joystickArea.addEventListener("touchend", () => {

    joystickActive = false;

    joystick.x = 0;
    joystick.y = 0;

    joystickStick.style.transform =
        `translate(0px, 0px)`;

});

// =========================
// HELPER
// =========================

function isColliding(a, b) {

    return (

        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y

    );

}

function updateScore() {

    scoreText.innerText = game.score;

}

function endGame() {

    game.running = false;

    gameOverScreen.style.display = "flex";

}

// =========================
// ENTITY FACTORY
// =========================

function createBullet() {

    return {

        // tengah tank

        x:
            game.player.x +
            (game.player.width / 2) -
            (CONFIG.BULLET.width / 2),

        // depan tank

        y: game.player.y - 20,

        width: CONFIG.BULLET.width,
        height: CONFIG.BULLET.height

    };

}

function createMonster() {

    return {

        x: Math.random() *
            (canvas.width - CONFIG.MONSTER.width),

        y: -CONFIG.MONSTER.height,

        width: CONFIG.MONSTER.width,
        height: CONFIG.MONSTER.height

    };

}

// =========================
// SPAWN
// =========================

function spawnBullet() {

    if (!game.running) return;

    game.bullets.push(createBullet());

}

function spawnMonster() {

    if (!game.running) return;

    game.monsters.push(createMonster());

}

// =========================
// AUTO FIRE
// =========================

// FIX TOTAL:
// AUTO FIRE SELALU AKTIF

setInterval(() => {

    spawnBullet();

}, CONFIG.BULLET.interval);

// =========================
// MONSTER LOOP
// =========================

setInterval(() => {

    spawnMonster();

}, CONFIG.MONSTER.interval);

// =========================
// UPDATE PLAYER
// =========================

function updatePlayer() {

    const player = game.player;

    // =========================
    // DESKTOP CONTROL
    // =========================

    if (!isMobile()) {

        if (keys["w"]) player.y -= player.speed;
        if (keys["s"]) player.y += player.speed;
        if (keys["a"]) player.x -= player.speed;
        if (keys["d"]) player.x += player.speed;

    }

    // =========================
    // MOBILE CONTROL
    // =========================

    else {

        player.x += joystick.x * player.speed;
        player.y += joystick.y * player.speed;

    }

    // =========================
    // BOUNDARY
    // =========================

    if (player.x < 0) player.x = 0;
    if (player.y < 0) player.y = 0;

    if (player.x + player.width > canvas.width) {

        player.x = canvas.width - player.width;

    }

    if (player.y + player.height > canvas.height) {

        player.y = canvas.height - player.height;

    }

}

// =========================
// UPDATE BULLETS
// =========================

function updateBullets() {

    for (let i = game.bullets.length - 1; i >= 0; i--) {

        const bullet = game.bullets[i];

        bullet.y -= CONFIG.BULLET.speed;

        if (bullet.y < -bullet.height) {

            game.bullets.splice(i, 1);

        }

    }

}

// =========================
// UPDATE MONSTERS
// =========================

function updateMonsters() {

    for (let i = game.monsters.length - 1; i >= 0; i--) {

        const monster = game.monsters[i];

        monster.y += CONFIG.MONSTER.speed;

        // HIT PLAYER

        if (isColliding(game.player, monster)) {

            game.monsters.splice(i, 1);

            game.score--;

            updateScore();

            if (game.score < 0) {

                endGame();

            }

        }

        // OUT SCREEN

        if (monster.y > canvas.height) {

            game.monsters.splice(i, 1);

        }

    }

}

// =========================
// COLLISION
// =========================

function handleBulletMonsterCollision() {

    for (let bi = game.bullets.length - 1; bi >= 0; bi--) {

        for (let mi = game.monsters.length - 1; mi >= 0; mi--) {

            const bullet = game.bullets[bi];
            const monster = game.monsters[mi];

            if (isColliding(bullet, monster)) {

                game.bullets.splice(bi, 1);

                game.monsters.splice(mi, 1);

                game.score++;

                updateScore();

                break;

            }

        }

    }

}

// =========================
// UPDATE
// =========================

function update() {

    if (!game.running) return;

    updatePlayer();

    updateBullets();

    updateMonsters();

    handleBulletMonsterCollision();

}

// =========================
// DRAW PLAYER
// =========================

function drawPlayer() {

    const p = game.player;

    ctx.drawImage(
        tankImg,
        p.x,
        p.y,
        p.width,
        p.height
    );

}

// =========================
// DRAW BULLETS
// =========================

function drawBullets() {

    game.bullets.forEach((bullet) => {

        // jika image bullet ada

        if (
            bulletImg.complete &&
            bulletImg.naturalWidth > 0
        ) {

            ctx.drawImage(
                bulletImg,
                bullet.x,
                bullet.y,
                bullet.width,
                bullet.height
            );

        }

        // fallback

        else {

            ctx.fillStyle = "orange";

            ctx.fillRect(
                bullet.x,
                bullet.y,
                bullet.width,
                bullet.height
            );

        }

    });

}

// =========================
// DRAW MONSTERS
// =========================

function drawMonsters() {

    game.monsters.forEach((monster) => {

        ctx.drawImage(
            monsterImg,
            monster.x,
            monster.y,
            monster.width,
            monster.height
        );

    });

}

// =========================
// DRAW
// =========================

function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();

    drawBullets();

    drawMonsters();

}

// =========================
// GAME LOOP
// =========================

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(gameLoop);

}

// =========================
// START GAME
// =========================

let loadedAssets = 0;

const assets = [
    tankImg,
    bulletImg,
    monsterImg
];

function onAssetLoaded() {

    loadedAssets++;

    if (loadedAssets === assets.length) {

        gameLoop();

    }

}

assets.forEach((asset) => {

    asset.onload = onAssetLoaded;

});