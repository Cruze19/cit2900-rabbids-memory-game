'use strict'; // Strict Mode requirement
import { CanvasAnimation } from './canvas.js';

// JSON data & game state object: images, names, and unique identifiers for each card
const cardDataJSON = [
    { id: 1, name: "Raddid 1", img: "images/rabbids/rabbid1.png" },
    { id: 2, name: "Raddid 2", img: "images/rabbids/rabbid2.png" },
    { id: 3, name: "Raddid 3", img: "images/rabbids/rabbid3.png" },
    { id: 4, name: "raddid 4", img: "images/rabbids/rabbid4.png" },
    { id: 5, name: "Raddid 5", img: "images/rabbids/rabbid5.png" },
    { id: 6, name: "Raddid 6", img: "images/rabbids/rabbid6.png" },
    { id: 7, name: "Raddid 7", img: "images/rabbids/rabbid7.png" },
    { id: 8, name: "raddid 8", img: "images/rabbids/rabbid8.png" },
    { id: 9, name: "Raddid 9", img: "images/rabbids/rabbid9.png" },
    { id: 10, name: "Raddid 10", img: "images/rabbids/rabbid10.png" },
    { id: 11, name: "Raddid 11", img: "images/rabbids/rabbid11.png" },
    { id: 12, name: "raddid 12", img: "images/rabbids/rabbid12.png" },
    
];

// Game state object: tracks score, mismatches, countdown timer, pairs, cards, and board lock
const gameState = {
    score: 0,
    mismatch: 0,
    timer: 0,
    timerInterval: null,
    matchedPair: 0,
    cards: [],
    flippedCards: [],
    isLocked: false,
    gameOver: false // Trake whether the game has ended
};

/*
    Promises Requirement
    Wrap embedded JSON data in a Promise
*/
function loadCardData() {
    return new Promise((resolve) => {
        // Decision Point: Simulate asynchronous loading using a Promise
        setTimeout(() => {
            resolve(cardDataJSON);
        }, 100);
    });
}

/*
    Game Logic & Functions
    Initialize and start a new game session.
 */
async function initializeGame() {
    const board = document.getElementById('game-board');
    board.innerHTML = ''; // Clear existing cards from the board

    // Reset game state variables for a new round
    gameState.score = 0;
    gameState.mismatch = 0;
    gameState.matchedPair = 0;
    gameState.flippedCards = []; // clear any leftover flipped cards on New Game
    gameState.timer = 100; // 100-second countdown timer
    gameState.isLocked = false;
    gameState.gameOver = false; // Allow card clicks again

    document.getElementById('timer').textContent = gameState.timer;
    updateScoreDisplay();

    // Clear any active interval before starting a new countdown on 'New Game'
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = setInterval(() => {
        gameState.timer--; // Count down by 1 second each tick
        document.getElementById('timer').textContent = gameState.timer;

        // Time-up logic: stop timer, lock board, and show score + mismatches
        if (gameState.timer <= 0) {
            clearInterval(gameState.timerInterval);

            gameState.gameOver = true; // End the game
            gameState.isLocked = true; // Lock the board

            alert(`Time's up! BWAAAH! Score: ${gameState.score}, Mismatches: ${gameState.mismatch}. Try again!`);
        }
    }, 1000);

    try {
        // Await the Promise to resolve the embedded JSON data
        const rawData = await loadCardData();

        // Duplicate and shuffle the card array using loop
        gameState.cards = duplicateAndShuffleCards(rawData);

        // Loop through cards array to create card elements into the DOM
        gameState.cards.forEach((cardData, index) => {
            const cardElement = document.createElement('div');
            cardElement.classList.add('card');
            cardElement.dataset.name = cardData.name;
            cardElement.dataset.index = index;
            cardElement.textContent = '?'; // Placeholder for card back

            // Event listener for user click to flip the card
            cardElement.addEventListener('click', () => handleCardClick(cardElement, cardData));
            board.appendChild(cardElement);
        });
    } catch (error) {
        console.error('Error starting the game:', error);
    }
}

/*
    Duplicates base cards and performs Fisher-Yates array
    shuffling loop.
 */
function duplicateAndShuffleCards(baseCards) {
    // Duplicate the array so every card has a matching pair
    const duplicated = [...baseCards, ...baseCards];

    // Loop through array elements in reverse order to shuffle
    for (let i = duplicated.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        // Swap array elements using destructuring assignment
        [duplicated[i], duplicated[j]] = [duplicated[j], duplicated[i]];
    }

    return duplicated;
}

/*
    Event handler for card clicks: flips card and triggers match check on 2nd card.
 */
function handleCardClick(element, data) {
    // Decision Point: Ignore clicks if the gameboard is locked or the card is already flipped/matched
    if (
        gameState.isLocked || 
        gameState.gameOver || 
        element.classList.contains('flipped') ||
        element.classList.contains('matched')
        ) {
        return;
    }

    // Reveal card image on web page
    element.classList.add('flipped');
    element.innerHTML = `<img src="${data.img}" alt="${data.name}">`;
    gameState.flippedCards.push({ element, data });

    // Decision Point: Check match logic when two cards are selected
    if (gameState.flippedCards.length === 2) {
        checkForMatch();
    }
}

/*
    Compares two selected cards: handles matches/win condition or mismatch/flip-back.
 */
function checkForMatch() {
    const [card1, card2] = gameState.flippedCards;

    // Decision Point: Evaluate if both flipped cards have matching names
    if (card1.data.name === card2.data.name) {
        card1.element.classList.add('matched');
        card2.element.classList.add('matched');

        // Update game state for matched pair and score
        gameState.score += 10;
        gameState.matchedPair++;
        gameState.flippedCards = [];
        updateScoreDisplay();

        // Decision Point: Check win condition if all pairs are matched
        if (gameState.matchedPair === gameState.cards.length / 2) {
            
            gameState = true;
            gameState.isLocked = true; 

            window.clearInterval(gameState.timerInterval);
            setTimeout(() => {
                alert(`BWAAAH! You won in ${gameState.timer} seconds! Your score is ${gameState.score}! 🏆, Mismatches: ${gameState.mismatch}`);
            }, 300);
        }
    } else {
        // Mismatch branch: count mistake, update UI, lock board, and flip cards back after 1s
        gameState.mismatch += 1;
        updateScoreDisplay();
        gameState.isLocked = true;

        setTimeout(() => {
            card1.element.classList.remove('flipped');
            card1.element.textContent = '?';
            card2.element.classList.remove('flipped');
            card2.element.textContent = '?';
            gameState.flippedCards = [];
            gameState.isLocked = false;
        }, 1000);
    }
}

/*
    Updates score and mismatch elements rendered on the web page.
 */
function updateScoreDisplay() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('mismatch').textContent = gameState.mismatch;
}

// Event listeners & initialization on page load
document.addEventListener('DOMContentLoaded', () => {
    // Start Canvas visual rendering and animation defined in canvas.js
    CanvasAnimation();

    // Event listener for Start / New Game button press
    const startBtn = document.getElementById('start-button');
    if (startBtn) {
        startBtn.addEventListener('click', initializeGame);
    }
});
