// --- Calculator Logic (Unchanged) ---
let currentInput = '0'; let previousInput = ''; let operation = null;
const currentDisplay = document.getElementById('current-operand');
const previousDisplay = document.getElementById('previous-operand');
function updateDisplay() { currentDisplay.innerText = currentInput; previousDisplay.innerText = operation ? `${previousInput} ${operation}` : ''; }
function appendNumber(number) { if (number === '.' && currentInput.includes('.')) return; currentInput = currentInput === '0' && number !== '.' ? number : currentInput + number; updateDisplay(); }
function appendOperator(op) { if (currentInput === '') return; if (previousInput !== '') calculate(); operation = op; previousInput = currentInput; currentInput = ''; updateDisplay(); }
function clearDisplay() { currentInput = '0'; previousInput = ''; operation = null; updateDisplay(); }
function deleteNumber() { currentInput = currentInput.toString().slice(0, -1) || '0'; updateDisplay(); }
function calculate() {
    let computation; const prev = parseFloat(previousInput); const current = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(current)) return;
    switch (operation) { case '+': computation = prev + current; break; case '-': computation = prev - current; break; case '*': computation = prev * current; break; case '/': computation = prev / current; break; default: return; }
    currentInput = computation.toString(); operation = null; previousInput = ''; updateDisplay();
}

// --- Audio Logic ---
const popSound = document.getElementById('pop-sound');
function playPopSound() {
    // Reset sound to start if it's already playing (allows rapid popping)
    popSound.currentTime = 0;
    popSound.play().catch(e => console.log("Audio play blocked until user interact"));
}

// --- Ambient Bubble Logic (JS Controlled) ---
const ambientContainer = document.getElementById('ambient-bubble-container');
function createAmbientBubble() {
    const bubble = document.createElement('div');
    bubble.classList.add('bubble', 'ambient-bubble');
    
    const size = Math.random() * 30 + 10;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.random() * 100}vw`;
    bubble.style.bottom = `-50px`;

    // Click handler for ambient bubbles
    bubble.addEventListener('click', (e) => {
        e.stopPropagation(); // Don't trigger body click
        burstBubble(bubble);
    });

    ambientContainer.appendChild(bubble);

    // JS Animation Loop for rising
    let posX = parseFloat(bubble.style.left);
    let posY = -50;
    const speedY = Math.random() * 2 + 1; // Rise speed
    const wobbleFactor = Math.random() * 2;

    function rise() {
        if (bubble.classList.contains('burst')) return; // Stop moving if bursting
        posY += speedY;
        // Add slight horizontal wobble
        const currentX = posX + Math.sin(posY / 20) * wobbleFactor;
        
        bubble.style.bottom = `${posY}px`;
        bubble.style.left = `${currentX}vw`;

        if (posY < window.innerHeight + 50) {
            requestAnimationFrame(rise);
        } else {
            bubble.remove();
        }
    }
    requestAnimationFrame(rise);
}
// Generate ambient bubbles every second
setInterval(createAmbientBubble, 1000);

// --- Click-to-Bubble Logic (Enhanced) ---
const clickBubbleContainer = document.getElementById('click-bubble-container');
document.addEventListener('click', (e) => {
    // Don't spawn bubbles if clicking calculator buttons
    if (!e.target.classList.contains('bubble-btn')) {
        createClickBubbles(e.clientX, e.clientY);
    }
});

function createClickBubbles(x, y) {
    const numBubbles = Math.floor(Math.random() * 3) + 3;
    for (let i = 0; i < numBubbles; i++) {
        const bubble = document.createElement('div');
        bubble.classList.add('bubble', 'click-bubble');
        const size = Math.random() * 15 + 10;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${x}px`;
        bubble.style.top = `${y}px`;
        
        // Random slight trajectory
        const velX = (Math.random() - 0.5) * 4;
        const velY = (Math.random() * -5) - 2; // Always moves up initially

        // Click handler for spawned bubbles
        bubble.addEventListener('click', (e) => {
            e.stopPropagation();
            burstBubble(bubble);
        });

        clickBubbleContainer.appendChild(bubble);

        // Physics animation loop for click-bubbles
        let curX = x;
        let curY = y;
        let opacity = 1;

        function animateClickBubble() {
            if (bubble.classList.contains('burst')) return;
            curX += velX;
            curY += velY;
            opacity -= 0.01; // Fade out

            bubble.style.left = `${curX}px`;
            bubble.style.top = `${curY}px`;
            bubble.style.opacity = opacity;

            if (opacity > 0 && curY > -50) {
                requestAnimationFrame(animateClickBubble);
            } else {
                bubble.remove();
            }
        }
        requestAnimationFrame(animateClickBubble);
    }
}

// Common function to burst any bubble element
function burstBubble(bubbleElement) {
    if (bubbleElement.classList.contains('burst')) return; // Already bursting
    
    playPopSound();
    bubbleElement.classList.add('burst');

    // Make the burst look irregular
    const randomRotation = Math.random() * 360;
    bubbleElement.style.transform = `scale(2) rotate(${randomRotation}deg)`;

    // Remove element after CSS animation finishes (0.3s)
    setTimeout(() => {
        bubbleElement.remove();
    }, 300);
}

// --- Dynamic Fish Logic (JS Animated) ---
const fishContainer = document.getElementById('fish-container');
const fishEmojis = ['🐟', '🐠', '🐡', '🦈'];
const numFish = 6;
const fishArray = [];

class Fish {
    constructor() {
        this.element = document.createElement('div');
        this.element.classList.add('fish');
        this.element.innerText = fishEmojis[Math.floor(Math.random() * fishEmojis.length)];
        
        // Initial random position
        this.x = Math.random() * window.innerWidth;
        this.y = Math.random() * window.innerHeight;
        
        // Physics properties
        this.normalSpeed = Math.random() * 2 + 1;
        this.fastSpeed = 15;
        this.currentSpeed = this.normalSpeed;
        this.angle = Math.random() * Math.PI * 2; // Random initial direction (radians)
        this.wobbleSpeed = Math.random() * 0.05;
        this.wobblePhase = Math.random() * 100;
        
        this.isFast = false;
        this.fastTimer = null;

        // Click handler: Go Fast!
        this.element.addEventListener('click', (e) => {
            e.stopPropagation(); // Don't trigger body click bubbles
            this.goFast();
        });

        fishContainer.appendChild(this.element);
    }

    update() {
        // 1. Natural Wandering (Wobble the angle slightly)
        this.wobblePhase += this.wobbleSpeed;
        const currentAngle = this.angle + Math.sin(this.wobblePhase) * 0.2;

        // 2. Calculate Velocity based on angle and speed
        const velX = Math.cos(currentAngle) * this.currentSpeed;
        const velY = Math.sin(currentAngle) * this.currentSpeed;

        // 3. Update Position
        this.x += velX;
        this.y += velY;

        // 4. Boundary Collision Detection (Turn around if hitting edge)
        const margin = 50;
        if (this.x < -margin) { this.angle = 0; } // Face right
        if (this.x > window.innerWidth + margin) { this.angle = Math.PI; } // Face left
        if (this.y < -margin) { this.angle = Math.PI / 2; } // Face down
        if (this.y > window.innerHeight + margin) { this.angle = -Math.PI / 2; } // Face up

        // 5. Update DOM Element (Position, Rotation, Flipping)
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;

        // Determine if fish is swimming left or right to flip the emoji appropriately
        const degrees = currentAngle * (180 / Math.PI);
        const isSwimmingLeft = (degrees > 90 && degrees < 270) || (degrees < -90 && degrees > -270);
        
        // We use scaleX(-1) to flip the emoji if moving left
        const flip = isSwimmingLeft ? 'scaleX(-1)' : 'scaleX(1)';
        
        // We don't rotate the fish vertically, just flip horizontal orientation.
        // It looks more natural for standard fish emojis.
        this.element.style.transform = `${flip}`;
    }

    goFast() {
        if (this.isFast) return; // Already going fast
        
        this.isFast = true;
        this.currentSpeed = this.fastSpeed;
        
        // Turn sharply 180 degrees when clicked to "scurry away"
        this.angle += Math.PI; 

        // Visual feedback: brief swell
        this.element.style.fontSize = '4rem';

        // Clear existing timer if clicked repeatedly
        if (this.fastTimer) clearTimeout(this.fastTimer);

        // Reset speed after 1 second
        this.fastTimer = setTimeout(() => {
            this.isFast = false;
            this.currentSpeed = this.normalSpeed;
            this.element.style.fontSize = '3rem';
        }, 1000);
    }
}

// Initialize Fish
for (let i = 0; i < numFish; i++) {
    fishArray.push(new Fish());
}

// --- Main Animation Loop (JS Physics Engine) ---
function animationLoop() {
    fishArray.forEach(fish => fish.update());
    requestAnimationFrame(animationLoop);
}
// Start the engine
animationLoop();