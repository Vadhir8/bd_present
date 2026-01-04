const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const levelNumberEl = document.getElementById("level-number");
const messageEl = document.getElementById("message");
const nextBtn = document.getElementById("nextLevelBtn");

let level = 1;
const tileSize = 32;
let mazeSize = 10;
let player = { x: 1, y: 1 };
let goal = { x: 8, y: 8 };

// 0 = camino, 1 = pared
let maze = [];

function generateMaze(difficulty = 10) {
    let valid = false;
  
    while (!valid) {
      maze = [];
  
      for (let y = 0; y < mazeSize; y++) {
        let row = [];
        for (let x = 0; x < mazeSize; x++) {
          if (
            x === 0 || y === 0 ||
            x === mazeSize - 1 || y === mazeSize - 1 ||
            Math.random() < difficulty / 100
          ) {
            row.push(1);
          } else {
            row.push(0);
          }
        }
        maze.push(row);
      }
  
      player = { x: 1, y: 1 };
      goal = { x: mazeSize - 2, y: mazeSize - 2 };
  
      maze[player.y][player.x] = 0;
      maze[goal.y][goal.x] = 0;
  
      valid = hasPath(maze);
    }
  }
  
  

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < mazeSize; y++) {
    for (let x = 0; x < mazeSize; x++) {
      if (maze[y][x] === 1) {
        ctx.fillStyle = "#555";
        ctx.fillRect(x * tileSize, y * tileSize, tileSize, tileSize);
      }
    }
  }
  

  // Puerta
  ctx.fillStyle = "gold";
  ctx.fillRect(goal.x * tileSize, goal.y * tileSize, tileSize, tileSize);

  // Jugador
  ctx.fillStyle = "cyan";
  ctx.beginPath();
  ctx.arc(
    player.x * tileSize + tileSize / 2,
    player.y * tileSize + tileSize / 2,
    tileSize / 3,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function move(dx, dy) {
  const nx = player.x + dx;
  const ny = player.y + dy;

  if (maze[ny][nx] === 0) {
    player.x = nx;
    player.y = ny;
  }

  if (player.x === goal.x && player.y === goal.y) {
    levelComplete();
  }

  draw();
}

function levelComplete() {
    if (level === 20) {
      showFinal();
      return;
    }
  
    messageEl.textContent = "¡Nivel completado!";
    nextBtn.style.display = "inline-block";
  }
  

document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") move(0, -1);
  if (e.key === "ArrowDown") move(0, 1);
  if (e.key === "ArrowLeft") move(-1, 0);
  if (e.key === "ArrowRight") move(1, 0);
});

nextBtn.addEventListener("click", () => {
  level++;
  loadLevel();
});

function loadLevel() {
  nextBtn.style.display = "none";
  messageEl.textContent = "";
  levelNumberEl.textContent = level;

  // Niveles especiales
  if (level === 5) {
    showWordSearch();
    return;
  }

  if (level === 10) {
    showMemoryGame();
    return;
  }

  if (level === 15) {
    showQuiz();
    return;
  }

  // 🔥 NIVEL FINAL CON LABERINTO GRANDE
  mazeSize = (level === 20) ? 20 : 10;
  canvas.width = mazeSize * tileSize;
  canvas.height = mazeSize * tileSize;

  generateMaze(10 + level * 2);
  draw();
}


loadLevel();

let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener("touchstart", e => {
  const touch = e.touches[0];
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
});

canvas.addEventListener("touchend", e => {
  const touch = e.changedTouches[0];
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 30) move(1, 0);
    if (dx < -30) move(-1, 0);
  } else {
    if (dy > 30) move(0, 1);
    if (dy < -30) move(0, -1);
  }
});

function showWordSearch() {
    canvas.style.display = "none";
  
    const words = [
      "AMOR",
      "GOZO",
      "PAZ",
      "PACIENCIA",
      "BENIGNIDAD",
      "BONDAD",
      "FE",
      "MANSEDUMBRE",
      "TEMPLANZA"
    ];
  
    messageEl.innerHTML = `
      <h2>Nivel 5 — Sopa de letras</h2>
      <p>
        Encuentra en la siguiente sopa de letras<br>
        <strong>los frutos del Espíritu Santo</strong>
      </p>
  
      <div id="word-list">
        ${words.map(w => `<span data-word="${w}">${w}</span>`).join(" • ")}
      </div>
  
      <div id="word-search" style="
        display: grid;
        grid-template-columns: repeat(15, 1fr);
        gap: 2px;
        max-width: 360px;
        margin: 15px auto;
      "></div>
  
      <button id="continueBtn" style="display:none;" onclick="completeSpecial()">
        Continuar ▶
      </button>
    `;
  
    generateWordSearch(words);
  }
  

  function completeSpecial() {
    canvas.style.display = "block";
    messageEl.innerHTML = "";
    nextBtn.style.display = "inline-block";
  }

  let memoryFirst = null;
let memoryLock = false;
let memoryMatches = 0;

function showMemoryGame() {
  canvas.style.display = "none";

  const symbols = [
    "🍎","🍌","🍇","🍓","🍒",
    "🐶","🐱","🦊","🐼","🐸"
  ];

  const cards = [...symbols, ...symbols]
    .sort(() => Math.random() - 0.5);

  memoryFirst = null;
  memoryLock = false;
  memoryMatches = 0;

  messageEl.innerHTML = `
    <h2>Nivel 10 — Memorama</h2>
    <p>Encuentra todos los pares</p>

    <div id="memory-grid" style="
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 8px;
      max-width: 360px;
      margin: 15px auto;
    "></div>

    <button id="continueBtn" style="display:none;" onclick="completeSpecial()">
      Continuar ▶
    </button>
  `;

  const grid = document.getElementById("memory-grid");

  cards.forEach(symbol => {
    const card = document.createElement("div");
    card.textContent = "❓";
    card.dataset.symbol = symbol;

    card.style.padding = "16px";
    card.style.background = "#333";
    card.style.cursor = "pointer";
    card.style.fontSize = "24px";
    card.style.userSelect = "none";

    card.onclick = () => flipCard(card);
    grid.appendChild(card);
  });
}


let quizIndex = 0;
let quizScore = 0;

const quizQuestions = [
  { q: "I speak without a mouth and hear without ears. What am I?", a: "echo" },
  { q: "What has keys but can't open locks?", a: "piano" },
  { q: "What runs but never walks?", a: "water" },
  { q: "The more you take, the more you leave behind. What are they?", a: "footsteps" },
  { q: "What has a face and two hands, but no arms or legs?", a: "clock" },
  { q: "What has a neck but no head?", a: "bottle" },
  { q: "What gets wetter the more it dries?", a: "towel" },
  { q: "What has an eye but cannot see?", a: "needle" }
];

function showQuiz() {
  canvas.style.display = "none";
  quizIndex = 0;
  quizScore = 0;
  renderQuiz();
}


  function showFinal() {
    canvas.style.display = "none";
    messageEl.innerHTML = `
      <h1>🎉 FELIZ CUMPLEAÑOS 🎉</h1>
      <p>Sea el Señor bendiciendo tu vida hoy y siempre!</p>
        <p>¡Gracias por jugar! <br>
        Memoriza el siguiente código: 24816, sin él no recibirás tu regalo el año que viene <br>
        (si Dios nos presta vida, claro).</p>
    `;
  }
  
  function generateWordSearch(words) {
    const size = 15;
    const grid = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => "")
    );
  
    // Colocar palabras (horizontal o vertical)
    words.forEach(word => {
      let placed = false;
  
      while (!placed) {
        const dir = Math.random() < 0.5 ? "H" : "V";
        const row = Math.floor(Math.random() * size);
        const col = Math.floor(Math.random() * size);
  
        if (dir === "H" && col + word.length <= size) {
          let fits = true;
          for (let i = 0; i < word.length; i++) {
            if (grid[row][col + i] !== "" && grid[row][col + i] !== word[i]) {
              fits = false;
            }
          }
          if (fits) {
            for (let i = 0; i < word.length; i++) {
              grid[row][col + i] = word[i];
            }
            placed = true;
          }
        }
  
        if (dir === "V" && row + word.length <= size) {
          let fits = true;
          for (let i = 0; i < word.length; i++) {
            if (grid[row + i][col] !== "" && grid[row + i][col] !== word[i]) {
              fits = false;
            }
          }
          if (fits) {
            for (let i = 0; i < word.length; i++) {
              grid[row + i][col] = word[i];
            }
            placed = true;
          }
        }
      }
    });
  
    // Rellenar letras aleatorias
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === "") {
          grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
        }
      }
    }
  
    renderWordSearch(grid, words);
  }

  let selectedCells = [];
let selectedWord = "";
let foundWords = [];

function renderWordSearch(grid, words) {
    const container = document.getElementById("word-search");
    container.innerHTML = "";
  
    grid.forEach(letter => {
      letter.forEach(char => {
        const cell = document.createElement("div");
        cell.textContent = char;
  
        cell.style.padding = "6px";
        cell.style.background = "#333";
        cell.style.cursor = "pointer";
        cell.style.userSelect = "none";
  
        cell.onclick = () => toggleCell(cell, char, words);
  
        container.appendChild(cell);
      });
    });
  }
  
  function toggleCell(cell, letter, words) {
    // Deseleccionar
    if (cell.classList.contains("selected")) {
      cell.classList.remove("selected");
      cell.style.background = "#333";
  
      const index = selectedCells.indexOf(cell);
      if (index > -1) {
        selectedCells.splice(index, 1);
        selectedWord = selectedWord.replace(letter, "");
      }
      return;
    }
  
    // Seleccionar
    cell.classList.add("selected");
    cell.style.background = "cyan";
    selectedCells.push(cell);
    selectedWord += letter;
  
    checkWord(words);
  }

  function checkWord(words) {
    words.forEach(word => {
      if (selectedWord === word && !foundWords.includes(word)) {
        foundWords.push(word);
  
        // Marcar palabra encontrada
        document.querySelectorAll("#word-list span").forEach(span => {
          if (span.dataset.word === word) {
            span.style.textDecoration = "line-through";
          }
        });
  
        // Fijar letras encontradas
        selectedCells.forEach(cell => {
          cell.style.background = "lime";
          cell.classList.remove("selected");
          cell.style.pointerEvents = "none";
        });
  
        selectedCells = [];
        selectedWord = "";
  
        if (foundWords.length === 9) {
          document.getElementById("continueBtn").style.display = "inline-block";
        }
      }
    });
  }
  

  function hasPath(maze) {
    const visited = Array.from({ length: mazeSize }, () =>
      Array.from({ length: mazeSize }, () => false)
    );
  
    const queue = [{ x: 1, y: 1 }];
    visited[1][1] = true;
  
    const targetX = mazeSize - 2;
    const targetY = mazeSize - 2;
  
    const directions = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 }
    ];
  
    while (queue.length > 0) {
      const { x, y } = queue.shift();
  
      if (x === targetX && y === targetY) {
        return true;
      }
  
      for (const d of directions) {
        const nx = x + d.x;
        const ny = y + d.y;
  
        if (
          nx >= 0 &&
          ny >= 0 &&
          nx < mazeSize &&
          ny < mazeSize &&
          !visited[ny][nx] &&
          maze[ny][nx] === 0
        ) {
          visited[ny][nx] = true;
          queue.push({ x: nx, y: ny });
        }
      }
    }
  
    return false;
  }
  
  

  function flipCard(card) {
    if (memoryLock || card.classList.contains("matched")) return;
  
    card.textContent = card.dataset.symbol;
  
    if (!memoryFirst) {
      memoryFirst = card;
      return;
    }
  
    if (memoryFirst === card) return;
  
    memoryLock = true;
  
    if (memoryFirst.dataset.symbol === card.dataset.symbol) {
      memoryFirst.classList.add("matched");
      card.classList.add("matched");
  
      memoryFirst.style.background = "lime";
      card.style.background = "lime";
  
      memoryMatches++;
      memoryFirst = null;
      memoryLock = false;
  
      if (memoryMatches === 10) {
        document.getElementById("continueBtn").style.display = "inline-block";
      }
    } else {
      setTimeout(() => {
        memoryFirst.textContent = "❓";
        card.textContent = "❓";
        memoryFirst = null;
        memoryLock = false;
      }, 700);
    }
  }

  function renderQuiz() {
    if (quizIndex >= quizQuestions.length) {
      messageEl.innerHTML = `
        <h2>Well done! 🎉</h2>
        <p>You solved all the riddles.</p>
        <button onclick="completeSpecial()">Continue ▶</button>
      `;
      return;
    }
  
    const current = quizQuestions[quizIndex];
  
    messageEl.innerHTML = `
      <h2>Nivel 15 — Riddles</h2>
      <p>
        Solve the following riddles.<br>
        They are in English.<br>
        <strong>All answers are ONE word.</strong>
      </p>
  
      <p><strong>Riddle ${quizIndex + 1} of ${quizQuestions.length}</strong></p>
      <p>${current.q}</p>
  
      <input id="quizAnswer" type="text" style="padding:6px;" />
      <br><br>
      <button onclick="submitQuiz()">Submit</button>
    `;
  }

  function submitQuiz() {
    const input = document.getElementById("quizAnswer");
    const answer = input.value.trim().toLowerCase();
  
    if (answer === quizQuestions[quizIndex].a) {
      quizIndex++;
      renderQuiz();
    } else {
      alert("Try again 🙂 (one word, in English)");
    }
  }
  
  