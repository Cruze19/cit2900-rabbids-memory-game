'use strict'; // Strict Mode requirement
import { CanvasAnimation } from './canvas.js'; 

/*
    Embedded JSON data for an array of 12 Rabbids card game.
    Each object represents a card with an id, name, and image path.
*/
const cardDataJSON = [
    { id: 1, name: "Rabbid 1", img: "images/rabbids/rabbid1.png" },
    { id: 2, name: "Rabbid 2", img: "images/rabbids/rabbid2.png" },
    { id: 3, name: "Rabbid 3", img: "images/rabbids/rabbid3.png" },
    { id: 4, name: "Rabbid 4", img: "images/rabbids/rabbid4.png" },
    { id: 5, name: "Rabbid 5", img: "images/rabbids/rabbid5.png" },
    { id: 6, name: "Rabbid 6", img: "images/rabbids/rabbid6.png" },
    { id: 7, name: "Rabbid 7", img: "images/rabbids/rabbid7.png" },
    { id: 8, name: "Rabbid 8", img: "images/rabbids/rabbid8.png" },
    { id: 9, name: "Rabbid 9", img: "images/rabbids/rabbid9.png" },
    { id: 10, name: "Rabbid 10", img: "images/rabbids/rabbid10.png" },
    { id: 11, name: "Rabbid 11", img: "images/rabbids/rabbid11.png" },
    { id: 12, name: "Rabbid 12", img: "images/rabbids/rabbid12.png" },
    
];

/*
    Game state object to track gameState variables:
    score, mismatches, timer, matched pairs, flipped cards, and game lock state.
 */
const gameState = {
    score: 0,
    mismatch: 0,
    timer: 0,
    timerInterval: null,
    matchedPair: 0,
    cards: [],
    flippedCards: [],
    isLocked: false, 
    gameOver: false // Track whether the game has ended
};

/*
    Asynchronous function to simulate laoding card data from cardDataJSON. 
    Return a Promise that resolves with the card data after a short delay.
*/
function loadCardData() {
    return new Promise((resolve) => {
        // Simulate a short delay to mimic asynchronous data loading in one-tenth of a second (100ms)
        setTimeout(() => {
            resolve(cardDataJSON); 
        }, 100);
    });
}

// Reset and start a new game: clear board, reset state, shuffle cards, and start coundown timer
async function initializeGame() {
    const board = document.getElementById('game-board'); 
    board.innerHTML = ''; // Clear existing cards from the board

    // Reset game state variables for a new round
    gameState.score = 0;
    gameState.mismatch = 0;
    gameState.matchedPair = 0;
    gameState.flippedCards = []; // clear any leftover flipped cards on New Game
    gameState.timer = 100; // 100-second countdown timer
    gameState.isLocked = false; // Unlock the board for new game
    gameState.gameOver = false; // Allow card clicks again

    document.getElementById('timer').textContent = gameState.timer;
    updateScoreDisplay();

    /*
        Clear any existing timerInterval to avoid multiple timers running at the same time, 
        then start a new countdown timer when player clicks 'New Game' button.
    */
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = setInterval(() => { 
        gameState.timer--; // Count down by 1 second each tick
        document.getElementById('timer').textContent = gameState.timer;

        // Time-up logic: stop timer, lock board, and show score + mismatches
        if (gameState.timer <= 0) {
            clearInterval(gameState.timerInterval);

            gameState.gameOver = true; // End the game
            gameState.isLocked = true; // Lock the board

            // alert the user with final score and mismatches count when time runs out
            alert(`Time's up! BWAAAH! Score: ${gameState.score}, Mismatches: ${gameState.mismatch}. Try again!`);
        }
    }, 1000); // 1-second interval for countdown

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

            // Add click event listener to each card element to handle (call handleCardClick) flipping and matching logic 
            cardElement.addEventListener('click', () => handleCardClick(cardElement, cardData));
            board.appendChild(cardElement);
        });
    // Catch any error that occurs during the game initialization process and log it to the console.
    } catch (error) {
        console.error('Error starting the game:', error);
    }
}

/*
    Duplicates base cards by use spread operator and performs Fisher-Yates array
    shuffling loop.
 */
function duplicateAndShuffleCards(baseCards) {
    // Duplicate the array to create a 24-card array so every card has a match.
    const duplicated = [...baseCards, ...baseCards];
    
    // Then it runs a Fisher-Yates shuffle loop backward from the last item down to index 1. 
    for (let i = duplicated.length - 1; i > 0; i--) {
        // On each step, it picks a random index j from 0 to i and swaps duplicated[i] and duplicated[j] using array destructuring.
        const j = Math.floor(Math.random() * (i + 1));
        [duplicated[i], duplicated[j]] = [duplicated[j], duplicated[i]];
    }
    
    return duplicated;
}


// Event handler for card clicks: flips card and triggers match check on 2nd card.
function handleCardClick(element, data) {

    /*
        Checks if the board is locked, the game is over, or the card is already flipped or matched. 
        If so, it returns early and ignores the click.
    */
    if (
        gameState.isLocked || 
        gameState.gameOver || 
        element.classList.contains('flipped') ||
        element.classList.contains('matched')
        ) {
        return;
    }

    // Flip the card img and store its data in the flippedCards array for match checking.
    element.classList.add('flipped');
    element.innerHTML = `<img src="${data.img}" alt="${data.name}">`;
    gameState.flippedCards.push({ element, data });

    // Check if two cards are flipped, then call checkForMatch to evaluate if they match or not.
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
            
            gameState.isLocked = true; 

            // Delay alert to allow last card flip animation to complete before showing win message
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

        // Delay flipping cards back to allow player to see the mismatched cards for 1 second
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
