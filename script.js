const API = 'http://localhost:3000';

    const LEVEL_CONFIG = [
    { level:1,  timePerRound:60, lives:5, spawnRate:1100, burnTime:2400, label:'Kaya mo yan!',      maxFoods:3 },
    { level:2,  timePerRound:55, lives:5, spawnRate:1000, burnTime:2200, label:'Medyo mainit na!',   maxFoods:4 },
    { level:3,  timePerRound:50, lives:4, spawnRate:950,  burnTime:2000, label:'Mag-ingat!',         maxFoods:4 },
    { level:4,  timePerRound:50, lives:4, spawnRate:900,  burnTime:1800, label:'Tumatagal na init!', maxFoods:5 },
    { level:5,  timePerRound:45, lives:4, spawnRate:850,  burnTime:1600, label:'Grabe na!',          maxFoods:5 },
    { level:6,  timePerRound:45, lives:3, spawnRate:800,  burnTime:1400, label:'Sunog na halos!',    maxFoods:6 },
    { level:7,  timePerRound:40, lives:3, spawnRate:750,  burnTime:1200, label:'Napakainit!',        maxFoods:6 },
    { level:8,  timePerRound:40, lives:3, spawnRate:700,  burnTime:1100, label:'Propesyonal lang!',  maxFoods:7 },
    { level:9,  timePerRound:35, lives:2, spawnRate:650,  burnTime:1000, label:'Halos imposible!',   maxFoods:7 },
    { level:10, timePerRound:30, lives:2, spawnRate:600,  burnTime:900,  label:'PINAKA-INIT!',       maxFoods:8 },
];

var score = 0;
var lives = 5;
var timeLeft = 60;
var gameRunning = false;
var currentLevel = 1;
var spawnInterval, timerInterval, comboResetTimer;
var combo = 0;
var playerName = 'IhawMaster';
var fromGameOver = false;
var activeSpawns = 0;

var foodEmoji = ['🍗','🌽','🍖','🦑','🍠','🥩','🍢','🧅'];
var bonusEmoji = ['💎','⭐','🌟'];

// Embers
var embersContainer = document.getElementById('embers');
for (var i = 0; i < 25; i++) {
    var e = document.createElement('div');
    e.className = 'ember';
    var size = 3 + Math.random() * 8;
    e.style.width = size + 'px';
    e.style.height = size + 'px';
    e.style.left = (Math.random() * 100) + 'vw';
    e.style.background = Math.random() > 0.5 ? '#ff6600' : '#ffaa00';
    e.style.animationDuration = (4 + Math.random() * 6) + 's';
    e.style.animationDelay = (Math.random() * 6) + 's';
    embersContainer.appendChild(e);
}

function showScreen(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
        screens[i].classList.remove('active');
        screens[i].style.display = 'none';
    }
    var el = document.getElementById(id);
    el.style.display = 'flex';
    setTimeout(function() { el.classList.add('active'); }, 10);
    if (id === 'leaderboard-screen') loadLeaderboard();
}

function backFromLB() {
    if (fromGameOver) {
        showScreen('game-screen');
    } else {
        showScreen('title-screen');
    }
}

function startFromTitle() {
    var input = document.getElementById('player-name').value.trim();
    playerName = input || 'IhawMaster';
    score = 0;
    lives = 3;
    currentLevel = 1;
    showScreen('game-screen');
    setTimeout(function() { startLevel(1); }, 300);
}

function showLevelUp(nextLevel) {
    if (nextLevel > 10) {
        showWin();
        return;
    }
    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    var foods = document.querySelectorAll('.food-item');
    for (var i = 0; i < foods.length; i++) foods[i].remove();

    var cfg = LEVEL_CONFIG[nextLevel - 1];
    document.getElementById('lu-level').textContent = nextLevel;

    var speedText = 'Normal';
    if (nextLevel > 3 && nextLevel <= 6) speedText = 'Mas Mabilis!';
    if (nextLevel > 6 && nextLevel <= 8) speedText = 'Super Bilis!!';
    if (nextLevel > 8) speedText = 'GRABE!!!';
    document.getElementById('lu-speed').textContent = speedText;
    document.getElementById('lu-food').textContent = cfg.maxFoods + ' items sa screen';

    showScreen('levelup-screen');

    document.getElementById('lu-continue-btn').onclick = function() {
        showScreen('game-screen');
        setTimeout(function() { startLevel(nextLevel); }, 300);
    };
}

function startLevel(lvl) {
    currentLevel = lvl;
    var cfg = LEVEL_CONFIG[lvl - 1];
    timeLeft = cfg.timePerRound;
    combo = 0;
    gameRunning = true;
    activeSpawns = 0;

    document.getElementById('go-overlay').classList.remove('show');
    document.getElementById('win-overlay').classList.remove('show');
    document.getElementById('hud-player').textContent = playerName;
    document.getElementById('combo-display').classList.remove('show');

    var oldFoods = document.querySelectorAll('.food-item');
    for (var i = 0; i < oldFoods.length; i++) oldFoods[i].remove();

    updateHUD();
    updateProgressBar();

    spawnInterval = setInterval(function() {
        var cfg2 = LEVEL_CONFIG[currentLevel - 1];
        if (activeSpawns < cfg2.maxFoods) spawnFood();
    }, cfg.spawnRate);

    timerInterval = setInterval(tick, 1000);
}

function restartGame() {
    score = 0;
    lives = 3;
    currentLevel = 1;
    startLevel(1);
}

function tick() {
    if (!gameRunning) return;
    timeLeft--;
    updateHUD();
    if (timeLeft % 8 === 0 && timeLeft > 0) spawnBonusItem();
    if (timeLeft <= 0) showLevelUp(currentLevel + 1);
}

function updateHUD() {
    document.getElementById('score-val').textContent = score;
    document.getElementById('timer-val').textContent = timeLeft;
    document.getElementById('level-num').textContent = currentLevel;

    var livesDisplay = lives > 0 ? lives + ' lives' : '0 lives';
    document.getElementById('lives-val').textContent = livesDisplay;

    var tv = document.getElementById('timer-val');
    if (timeLeft <= 5) {
        tv.classList.add('timer-danger');
    } else {
        tv.classList.remove('timer-danger');
    }
}

function updateProgressBar() {
    var pct = ((currentLevel - 1) / 10) * 100;
    document.getElementById('level-progress-bar').style.width = pct + '%';
    var cfg = LEVEL_CONFIG[currentLevel - 1];
    document.getElementById('level-progress-label').textContent =
        'LEVEL ' + currentLevel + ' / 10 - ' + cfg.label;
}

function spawnFood() {
    if (!gameRunning) return;
    var cfg = LEVEL_CONFIG[currentLevel - 1];
    var container = document.getElementById('game-container');
    var food = document.createElement('div');
    food.className = 'food-item';
    food.textContent = foodEmoji[Math.floor(Math.random() * foodEmoji.length)];

    var padX = 55, padY = 45;
    food.style.left = (padX + Math.random() * (container.offsetWidth - padX * 2)) + 'px';
    food.style.top = (padY + Math.random() * (container.offsetHeight - 130)) + 'px';

    activeSpawns++;

    var burnTime = cfg.burnTime;
    var warnTime = burnTime * 0.55;

    var warnT = setTimeout(function() {
        if (food.parentNode) food.classList.add('warning');
    }, warnTime);

    var burnT = setTimeout(function() {
        if (food.parentNode) {
            food.classList.remove('warning');
            food.classList.add('burning');
            food.textContent = '💨';
            setTimeout(function() {
                if (food.parentNode) {
                    food.remove();
                    activeSpawns = Math.max(0, activeSpawns - 1);
                    loseLife();
                }
            }, 300);
        }
    }, burnTime);

    food.addEventListener('click', function() {
        clearTimeout(warnT);
        clearTimeout(burnT);
        activeSpawns = Math.max(0, activeSpawns - 1);
        clickFood(food, 10 + (currentLevel - 1) * 2);
    });

    container.appendChild(food);
}

function spawnBonusItem() {
    if (!gameRunning) return;
    var container = document.getElementById('game-container');
    var food = document.createElement('div');
    food.className = 'food-item';
    food.textContent = bonusEmoji[Math.floor(Math.random() * bonusEmoji.length)];
    food.style.left = (80 + Math.random() * 580) + 'px';
    food.style.top = (50 + Math.random() * 300) + 'px';
    food.style.fontSize = '3.5rem';
    food.style.filter = 'drop-shadow(0 0 15px gold)';

    var t = setTimeout(function() {
        if (food.parentNode) food.remove();
    }, 2500);

    food.addEventListener('click', function() {
        clearTimeout(t);
        clickFood(food, 35);
    });

    container.appendChild(food);
}

function clickFood(food, pts) {
    var container = document.getElementById('game-container');
    var cr = container.getBoundingClientRect();
    var fr = food.getBoundingClientRect();

    combo++;
    var bonusPts = combo >= 3 ? Math.floor(combo * 1.5) : 0;
    var total = pts + bonusPts;
    score += total;

    var color = combo >= 3 ? '#ffdd00' : '#ffffff';
    var text = combo >= 3 ? '+' + total + ' COMBO x' + combo + '!' : '+' + total;

    showPop(fr.left - cr.left + 20, fr.top - cr.top, text, color);

    if (combo >= 3) {
        document.getElementById('combo-display').textContent = 'COMBO x' + combo + '!';
        document.getElementById('combo-display').classList.add('show');
    }

    clearTimeout(comboResetTimer);
    comboResetTimer = setTimeout(function() {
        combo = 0;
        document.getElementById('combo-display').classList.remove('show');
    }, 1500);

    food.remove();
    updateHUD();
}

function showPop(x, y, text, color) {
    var el = document.createElement('div');
    el.className = 'score-pop';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.color = color;
    document.getElementById('game-container').appendChild(el);
    setTimeout(function() { el.remove(); }, 900);
}

function loseLife() {
    if (!gameRunning) return;
    lives--;
    if (lives < 0) lives = 0;
    updateHUD();

    var gc = document.getElementById('game-container');
    gc.classList.add('shake');
    setTimeout(function() { gc.classList.remove('shake'); }, 400);

    if (lives <= 0) endGame();
}

function endGame() {
    if (!gameRunning) return;
    gameRunning = false;
    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    var foods = document.querySelectorAll('.food-item');
    for (var i = 0; i < foods.length; i++) foods[i].remove();

    fromGameOver = true;
    document.getElementById('go-name').textContent = playerName;
    document.getElementById('go-score').textContent = score;
    document.getElementById('go-level').textContent = 'Level ' + currentLevel;
    document.getElementById('go-overlay').classList.add('show');

    saveScore(playerName, score, currentLevel);
}

function showWin() {
    gameRunning = false;
    clearInterval(spawnInterval);
    clearInterval(timerInterval);
    var foods = document.querySelectorAll('.food-item');
    for (var i = 0; i < foods.length; i++) foods[i].remove();

    fromGameOver = true;
    document.getElementById('win-name').textContent = playerName;
    document.getElementById('win-score').textContent = score;
    document.getElementById('win-overlay').classList.add('show');

    saveScore(playerName, score, 10);
}

function saveScore(name, sc, lvl) {
    console.log('Saving score...', name, sc, lvl);
    fetch('http://localhost:3000/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: name, score: sc, level: lvl })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) { console.log('Saved!', data); })
    .catch(function(err) { console.log('Error saving:', err); });
}

function loadLeaderboard() {
    var list = document.getElementById('lb-list');
    list.innerHTML = '<div class="empty-lb">Loading...</div>';

    fetch('http://localhost:3000/leaderboard')
        .then(function(res) { return res.json(); })
        .then(function(data) { renderLB(data); })
        .catch(function(err) {
            console.log('LB error:', err);
            list.innerHTML = '<div class="empty-lb">Hindi ma-load ang scores!</div>';
        });
}

function renderLB(arr) {
    var list = document.getElementById('lb-list');
    if (!arr || arr.length === 0) {
        list.innerHTML = '<div class="empty-lb">Wala pang manlalaro! Maging una sa Hall of Flame!</div>';
        return;
    }
    var medals = ['🥇','🥈','🥉'];
    var classes = ['gold','silver','bronze'];
    var html = '';
    var max = Math.min(arr.length, 10);
    for (var i = 0; i < max; i++) {
        var s = arr[i];
        var rowClass = classes[i] || '';
        var rank = medals[i] || (i + 1);
        var name = s.player_name || s.name || 'Player';
        html += '<div class="lb-row ' + rowClass + '">';
        html += '<span class="lb-rank">' + rank + '</span>';
        html += '<span class="lb-name">' + name + '</span>';
        html += '<div class="lb-info">';
        html += '<span class="lb-pts">' + s.score + ' pts</span>';
        html += '<span class="lb-lvl">Level ' + (s.level || 1) + '</span>';
        html += '</div></div>';
    }
    list.innerHTML = html;
}

function clearScores() {
    if (confirm('Burahin ang lahat ng scores?')) {
        localStorage.removeItem('ihaw_scores');
        loadLeaderboard();
    }
}