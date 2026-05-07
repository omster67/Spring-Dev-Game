/**
 * RUBIK'S CUBE - 3D LOGIC ENGINE
 * Concepts: WEBGL Coordinate systems, Vector Math, and Object-Oriented Programming.
 */

// --- GLOBAL STATE ---
let cube = []; // Array to hold 27 individual small cubes
const cubeSize = 50; 
let currentMove = null; // The move object currently being animated
let moveQueue = []; // A list of moves waiting to be performed 

// Game flow variables
let timerRunning = false;
let startTime = 0;
let timeLeft = 900; // 15-minute limit (in seconds)
let gameStarted = false;
let scrambling = false;
let waitingToStart = false; // Waits for the user to scramble and start
let bestTime = localStorage.getItem("bestScore") || "--"; // High Score

// --- CORE P5.JS FUNCTIONS ---

function setup() {
  // WEBGL mode enables a 3D coordinate system (X, Y, Z)
  createCanvas(windowWidth, windowHeight, WEBGL);

  // Retrieves the high score from the browsers memory
  const bestEl = document.getElementById("best");
  if (bestEl) bestEl.innerText = bestTime;

  spawnCube(); // Spawns all 27 individual pieces
}


function draw() {
  background(240);

  // orbitControl allows the user to click-and-drag the mouse to rotate the camera view
  if (mouseX > 250 || mouseY > 300) {
    orbitControl(4, 4, 0.1);
  }

  // ANIMATION ENGINE:
  // If no move is playing and there are moves in the queue, it moves to the next move
  if (currentMove === null && moveQueue.length > 0) {
    currentMove = moveQueue.shift();
  }

  // If a move is active, calculate its rotation angle for the current frame
  if (currentMove) currentMove.update();

  // RENDER LOOP: Iterate through all 27 blocks and draw them
  for (let cubie of cube) cubie.show();

  updateLogic(); // Checks the timer, scramble status, and UI text
  
  translate(200, 50, 0); 
  
  // --- SCALE METHOD ---
  // 1.0 is 100% size. 0.6 is 60% size (zoomed out).
  scale(0.6);
}

// --- CORE LOGIC ---

function spawnCube() {
  cube = [];
  // Triple loop creates a 3x3x3 grid from -1 to 1 on X, Y, and Z axes
  for (let x = -1; x <= 1; x++) { // Left and Right
    for (let y = -1; y <= 1; y++) { // Top and Bottom
      for (let z = -1; z <= 1; z++) { // Front and Back
        cube.push(new Cubie(x, y, z));
      }
    }
  }
}


function updateLogic() {
  const timerEl = document.getElementById("timer");
  const statusEl = document.getElementById("status");
  const btnEl = document.getElementById("btn");

  // 1. TIMER HANDLING
  if (timerRunning) {
    let elapsed = (millis() - startTime) / 1000;
    timeLeft = max(0, 900 - elapsed);

    // Check if solved only when cube is stationary
    if (moveQueue.length === 0 && currentMove === null) {
    }

    // Auto-stop if time runs out
    if (timeLeft <= 0) timerRunning = false;
  }

  // 2. SCRAMBLE TRANSITION
  // If we were scrambling and the move queue doesn't start, it moves to    the "READY" state
  if (scrambling && moveQueue.length === 0 && currentMove === null) {
    scrambling = false;
    waitingToStart = true;
  }

  // 3. UI SYNCING
  // Convert timeLeft (seconds) into Mins:Secs format
  let mins = floor(timeLeft / 60);
  let secs = floor(timeLeft % 60);

  if (timerEl) timerEl.innerText = mins + ":" + nf(secs, 2);

  // Update the status text based on what the engine is doing
  if (statusEl) {
    statusEl.innerText = scrambling
      ? "SCRAMBLING..."
      : waitingToStart
      ? "READY"
      : timerRunning
      ? "SOLVING"
      : "IDLE";
  }

  // Update the main button text
  if (btnEl) {
    btnEl.innerText = waitingToStart ? "START TIMER" : "SCRAMBLE";
  }
}

/**
 * HandleInput: Translates key presses into move objects
 * @param {string} k - The key representing the different face keys
 * @param {number} speed - How fast the rotation happens (in radians per frame)
 */
function handleInput(k, speed) {
  if (waitingToStart && !scrambling) return;

  // Each move targets an axis (x,y,z), a slice (-1,0,1), and a direction (1)
  if (k === "f") moveQueue.push(new Move("z", 1, 1, speed)); // Front Face
  
  if (k === "b") moveQueue.push(new Move("z", -1, 1, speed)); // Back Face
  
  if (k === "u") moveQueue.push(new Move("y", -1, 1, speed)); // Up Face
  
  if (k === "d") moveQueue.push(new Move("y", 1, 1, speed)); // Down Face
  
  if (k === "r") moveQueue.push(new Move("x", 1, 1, speed)); // Right Face
  
  if (k === "l") moveQueue.push(new Move("x", -1, 1, speed)); // Left Face

  // Slice Rotations (Middle layers)
  if (k === "j") moveQueue.push(new Move("z", 0, 1, speed));
  if (k === "m") moveQueue.push(new Move("x", 0, 1, speed));
  if (k === "n") moveQueue.push(new Move("y", 0, 1, speed));
}

function handleClick() {
  if (waitingToStart) {
    waitingToStart = false;
    timerRunning = true;
    startTime = millis();
  } else if (!scrambling && !timerRunning) {
    scrambling = true;
    const moves = ["f", "b", "u", "d", "r", "l", "m", "n", "j"];
    for (let i = 0; i < 20; i++) {
      handleInput(random(moves), 0.5);
    }
  }
}

function keyPressed() { // Scramble
  if (key === "s" || key === "S") {
    handleClick();
  } else {
    handleInput(key.toLowerCase(), 0.2);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// --- CLASSES ---

/**
 * CUBIE CLASS: The blueprint for a single piece of the Rubik's Cube.
 */
class Cubie {
  constructor(x, y, z) {
    this.pos = createVector(x, y, z); // Logical position in the 3x3x3 grid

    // Each cubie has 6 face directions (v) and a color (c)
    
    // Colors are only assigned if the piece is on the outer surface
    
    
    
    this.colors = [
      { v: createVector(0, 0, 1), c: z === 1 ? color("blue") : null }, // Front
      
      { v: createVector(0, 0, -1), c: z === -1 ? color("green") : null }, // Back
      
      { v: createVector(0, -1, 0), c: y === -1 ? color("white") : null }, // Top
      
      { v: createVector(0, 1, 0), c: y === 1 ? color("yellow") : null }, // Bottom
      
      { v: createVector(1, 0, 0), c: x === 1 ? color("red") : null }, // Right
      
      { v: createVector(-1, 0, 0), c: x === -1 ? color("orange") : null }, // Left
    ];
  }

  show() {
    push(); // Saves the current coordinate state

    // ANIMATION: If this cubie is part of the moving slice, rotate the whole coordinate system
    if (currentMove && currentMove.isPart(this)) {
      if (currentMove.axis === "x") rotateX(currentMove.angle);
      if (currentMove.axis === "y") rotateY(currentMove.angle);
      if (currentMove.axis === "z") rotateZ(currentMove.angle);
    }

    // Translate to the cubie's grid position multiplied by visual size
    translate(
      this.pos.x * cubeSize,
      this.pos.y * cubeSize,
      this.pos.z * cubeSize
    );

    // Draw the black box 
    fill(30);
    stroke(0);
    strokeWeight(2);
    box(cubeSize);

    // Draw the 6 face sticker colors
    for (let col of this.colors) {
      if (col.c) {
        push();
        fill(col.c);
        noStroke();
        let offset = cubeSize / 2 + 1; // Move sticker slightly outside the box to prevent flickering
        translate(col.v.x * offset, col.v.y * offset, col.v.z * offset);

        // Rotate the plane to face the correct direction (X/Y axis rotation)
        if (col.v.x !== 0) rotateY(HALF_PI);
        if (col.v.y !== 0) rotateX(HALF_PI);

        plane(cubeSize * 0.8); // The colored sticker
        pop();
      }
    }
    pop(); // Restore the previous coordinate state
  }
}

/**
 * MOVE CLASS: Handles rotation math and logical data updates.
 */
class Move {
  constructor(axis, slice, dir, speed) {
    this.axis = axis; // 'x', 'y', or 'z'
    this.slice = slice; // Which layer (-1, 0, 1)
    this.dir = dir; // 1 (Right/Clockwise) or -1 (Left/Counter)
    this.speed = speed; // Increment per frame
    this.angle = 0; // Current animation angle
  }

  // Helper: Checks if a cubie belongs to the slice we are rotating
  isPart(c) {
    return round(c.pos[this.axis]) === this.slice;
  }

  update() {
    this.angle += this.speed * this.dir;

    // Once we reach 90 degrees (HALF_PI), the animation stops
    if (abs(this.angle) >= HALF_PI) {
      for (let c of cube) {
        if (this.isPart(c)) {
          // MATH: Rotation Matrix -> Updates the Logical Grid Position
          let p = c.pos;
          if (this.axis === "z")
            [p.x, p.y] = [round(-p.y * this.dir), round(p.x * this.dir)];
          if (this.axis === "x")
            [p.y, p.z] = [round(-p.z * this.dir), round(p.y * this.dir)];
          if (this.axis === "y")
            [p.x, p.z] = [round(p.z * this.dir), round(-p.x * this.dir)];

          // MATH: Rotate the Face Direction Vectors
          // This keeps track of which color is now facing 'Up', 'Left', etc
          for (let col of c.colors) {
            let v = col.v;
            if (this.axis === "z")
              [v.x, v.y] = [round(-v.y * this.dir), round(v.x * this.dir)];
            if (this.axis === "x")
              [v.y, v.z] = [round(-v.z * this.dir), round(v.y * this.dir)];
            if (this.axis === "y")
              [v.x, v.z] = [round(v.z * this.dir), round(-v.x * this.dir)];
          }
        }
      }
      currentMove = null; // Signal that the move is done
    }
  }
}