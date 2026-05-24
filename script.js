/* ========================================
   QUIZ APPLICATION - MAIN SCRIPT
   ======================================== */

// ==========================================
// QUIZ DATA
// ==========================================

const quizData = [
    {
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correct: 2
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        correct: 3
    },
    {
        question: "Who wrote 'Romeo and Juliet'?",
        options: ["Jane Austen", "William Shakespeare", "Mark Twain", "Charles Dickens"],
        correct: 1
    },
    {
        question: "What is the smallest prime number?",
        options: ["0", "1", "2", "3"],
        correct: 2
    },
    {
        question: "Which country is home to the Eiffel Tower?",
        options: ["Germany", "Italy", "France", "Spain"],
        correct: 2
    },
    {
        question: "What is the chemical symbol for Gold?",
        options: ["Go", "Gd", "Au", "Ag"],
        correct: 2
    },
    {
        question: "How many sides does a hexagon have?",
        options: ["5", "6", "7", "8"],
        correct: 1
    },
    {
        question: "Which is the fastest land animal?",
        options: ["Lion", "Gazelle", "Cheetah", "Greyhound"],
        correct: 2
    },
    {
        question: "What is the capital of Japan?",
        options: ["Osaka", "Kyoto", "Tokyo", "Hiroshima"],
        correct: 2
    }
];

// ==========================================
// QUIZ STATE MANAGEMENT
// ==========================================

const quizState = {
    currentQuestion: 0,
    score: 0,
    selectedAnswers: new Array(10).fill(null),
    timeLeft: 15,
    timerInterval: null,
    answerAdvanceTimeout: null,
    isAnswered: false,
    isQuizActive: false,
    selectedCategory: null,
    selectedDifficulty: null,
    currentQuizQuestions: [],
    quizMode: 'default'
};

// ==========================================
// DOM ELEMENTS
// ==========================================

const domElements = {
    // Screens
    welcomeScreen: document.getElementById('welcomeScreen'),
    quizContainer: document.getElementById('quizContainer'),
    scoreScreen: document.getElementById('scoreScreen'),
    
    // Buttons
    startBtn: document.getElementById('startBtn'),
    nextBtn: document.getElementById('nextBtn'),
    prevBtn: document.getElementById('prevBtn'),
    restartBtn: document.getElementById('restartBtn'),
    
    // Quiz Elements
    optionsContainer: document.getElementById('optionsContainer'),
    questionText: document.getElementById('questionText'),
    questionNumber: document.getElementById('questionNumber'),
    timerElement: document.getElementById('timer'),
    timerValue: document.getElementById('timerValue'),
    
    // Progress Elements
    progressCompleted: document.getElementById('progressCompleted'),
    currentQuestionDisplay: document.getElementById('currentQuestion'),
    totalQuestionsDisplay: document.getElementById('totalQuestions'),
    progressPercentage: document.getElementById('progressPercentage'),
    
    // Current Score Elements
    currentScoreDisplay: document.getElementById('currentScore'),
    maxScoreDisplay: document.getElementById('maxScore'),
    
    // Score Results Elements
    scoreValue: document.getElementById('scoreValue'),
    totalScore: document.getElementById('totalScore'),
    correctCount: document.getElementById('correctCount'),
    wrongCount: document.getElementById('wrongCount'),
    accuracy: document.getElementById('accuracy'),
    scoreMessage: document.getElementById('scoreMessage'),
    scoreEmoji: document.getElementById('scoreEmoji')
};

// ==========================================
// INITIALIZATION
// ==========================================

/**
 * Initialize the quiz application
 */
function initializeQuiz() {
    // Set total questions
    domElements.totalQuestionsDisplay.textContent = 10;
    
    // Add event listeners
    addEventListeners();
}

/**
 * Get current question from appropriate data source
 */
function getCurrentQuestion() {
    if (quizState.quizMode === 'category' && quizState.currentQuizQuestions.length > 0) {
        return quizState.currentQuizQuestions[quizState.currentQuestion];
    }
    return quizData[quizState.currentQuestion];
}

/**
 * Get all questions for the current quiz mode.
 */
function getActiveQuestions() {
    if (quizState.quizMode === 'category' && quizState.currentQuizQuestions.length > 0) {
        return quizState.currentQuizQuestions;
    }

    return quizData;
}

/**
 * Add event listeners to interactive elements
 */
function addEventListeners() {
    domElements.startBtn.addEventListener('click', startQuiz);
    domElements.nextBtn.addEventListener('click', nextQuestion);
    domElements.prevBtn.addEventListener('click', prevQuestion);
    domElements.restartBtn.addEventListener('click', restartQuiz);
}

function playSound(soundId) {
    const sound = document.getElementById(soundId);
    if (!sound) return;

    sound.currentTime = 0;
    sound.play().catch(() => {
        // Browser autoplay rules can block short feedback sounds.
    });
}

// ==========================================
// QUIZ FLOW FUNCTIONS
// ==========================================

/**
 * Start the quiz
 */
function startQuiz() {
    clearTimeout(quizState.answerAdvanceTimeout);
    quizState.quizMode = 'default';
    quizState.currentQuizQuestions = [...quizData];
    quizState.currentQuestion = 0;
    quizState.score = 0;
    quizState.selectedAnswers = new Array(quizData.length).fill(null);
    quizState.timeLeft = 15;
    quizState.isAnswered = false;
    quizState.isQuizActive = true;
    
    // Hide welcome screen, show quiz
    domElements.welcomeScreen.classList.add('hidden');
    domElements.quizContainer.classList.remove('hidden');
    
    // Load first question
    loadQuestion();
    
    // Add ripple effect to button
    addRippleEffect(domElements.startBtn);
}

/**
 * Load current question and options
 */
function loadQuestion() {
    clearTimeout(quizState.answerAdvanceTimeout);
    const question = getCurrentQuestion();

    if (!question) {
        endQuiz();
        return;
    }
    
    // Reset answered state
    quizState.isAnswered = quizState.selectedAnswers[quizState.currentQuestion] !== null;
    
    // Update question display
    updateQuestionDisplay(question);
    
    // Load options
    loadOptions(question);
    
    // Update progress
    updateProgress();
    
    // Update current score display
    updateCurrentScoreDisplay();
    
    // Update button states
    updateButtonStates();
    
    // Reset timer
    resetTimer();
}

/**
 * Update question display
 */
function updateQuestionDisplay(question) {
    domElements.questionNumber.textContent = `Question ${quizState.currentQuestion + 1}`;
    domElements.questionText.textContent = question.question;
    domElements.currentQuestionDisplay.textContent = quizState.currentQuestion + 1;
}

/**
 * Load options for current question
 */
function loadOptions(question) {
    const options = domElements.optionsContainer.querySelectorAll('.option');
    
    options.forEach((option, index) => {
        // Clear previous content
        option.innerHTML = '';
        
        // Build option HTML
        option.innerHTML = `
            <div class="option-letter">${String.fromCharCode(65 + index)}</div>
            <div class="option-text">${question.options[index]}</div>
        `;
        
        // Set data attribute
        option.setAttribute('data-option', index);
        
        // Remove previous classes
        option.classList.remove('selected', 'correct', 'incorrect', 'disabled');
        
        // Mark previously selected answer
        const selectedAnswer = quizState.selectedAnswers[quizState.currentQuestion];
        if (selectedAnswer === index) {
            option.classList.add('selected');
            option.classList.add(index === question.correct ? 'correct' : 'incorrect');
        }

        if (selectedAnswer !== null) {
            if (index === question.correct) {
                option.classList.add('correct');
            }
            option.classList.add('disabled');
        }

        option.onclick = () => selectAnswer(index);
    });
}

/**
 * Select an answer option
 */
function selectAnswer(index) {
    if (quizState.isAnswered) return;
    
    // Store selected answer
    quizState.selectedAnswers[quizState.currentQuestion] = index;
    
    // Get current question and check if answer is correct
    const currentQuestion = getCurrentQuestion();
    const isCorrect = currentQuestion && index === currentQuestion.correct;
    
    // Mark options with feedback
    const options = domElements.optionsContainer.querySelectorAll('.option');
    options.forEach((option, optionIndex) => {
        if (optionIndex === index) {
            option.classList.add(isCorrect ? 'correct' : 'incorrect');
            option.classList.add('selected');
        } else if (!isCorrect && optionIndex === currentQuestion.correct) {
            option.classList.add('correct');
        }
        option.classList.add('disabled');
    });
    
    // Play sound effect
    playSound(isCorrect ? 'correctSound' : 'incorrectSound');
    
    // Update score if correct
    if (isCorrect) {
        quizState.score++;
        updateCurrentScoreDisplay();
    }
    
    // Enable next button briefly, then move forward automatically.
    quizState.answerAdvanceTimeout = setTimeout(() => {
        domElements.nextBtn.disabled = false;
        nextQuestion();
    }, 900);
    
    // Add ripple effect
    addRippleEffect(options[index]);
    
    // Mark as answered
    quizState.isAnswered = true;
}

/**
 * Move to next question
 */
function nextQuestion() {
    clearTimeout(quizState.answerAdvanceTimeout);
    const totalQuestions = getActiveQuestions().length;

    if (quizState.currentQuestion < totalQuestions - 1) {
        quizState.currentQuestion++;
        loadQuestion();
        addRippleEffect(domElements.nextBtn);
    } else {
        endQuiz();
    }
}

/**
 * Move to previous question
 */
function prevQuestion() {
    clearTimeout(quizState.answerAdvanceTimeout);
    if (quizState.currentQuestion > 0) {
        quizState.currentQuestion--;
        loadQuestion();
        addRippleEffect(domElements.prevBtn);
    }
}

/**
 * End the quiz and calculate score
 */
function endQuiz() {
    clearTimeout(quizState.answerAdvanceTimeout);
    clearInterval(quizState.timerInterval);
    quizState.isQuizActive = false;
    
    // Calculate score
    calculateScore();
    
    // Show results
    showResults();
}

/**
 * Calculate the quiz score
 */
function calculateScore() {
    const questions = getActiveQuestions();
    quizState.score = 0;
    
    quizState.selectedAnswers.forEach((answer, index) => {
        if (questions[index] && answer === questions[index].correct) {
            quizState.score++;
        }
    });
}

/**
 * Calculate final percentage score
 */
function calculatePercentage() {
    const totalQuestions = getActiveQuestions().length;
    return totalQuestions === 0 ? 0 : Math.round((quizState.score / totalQuestions) * 100);
}

/**
 * Display the results screen
 */
function showResults() {
    // Hide quiz container, show score screen
    domElements.quizContainer.classList.add('hidden');
    domElements.scoreScreen.classList.remove('hidden');
    
    // Calculate statistics
    const totalQuestions = quizState.currentQuizQuestions.length;
    const correctAnswers = quizState.score;
    const wrongAnswers = totalQuestions - correctAnswers;
    const percentage = calculatePercentage();
    
    // Update score display with animation
    animateScoreReveal(domElements.scoreValue, correctAnswers, totalQuestions);
    domElements.totalScore.textContent = `${correctAnswers}/${totalQuestions}`;
    domElements.correctCount.textContent = correctAnswers;
    domElements.wrongCount.textContent = wrongAnswers;
    domElements.accuracy.textContent = `${percentage}%`;
    
    // Play success sound
    playSound('successSound');
    
    // Set emoji and message based on performance
    setResultsEmoji(percentage);
    setResultsMessage(percentage);
    renderAnswerReview();
    
    // Trigger celebration for high scores
    if (percentage >= 90) {
        celebrateScore('perfect');
    } else if (percentage >= 80) {
        celebrateScore('excellent');
    } else if (percentage >= 70) {
        celebrateScore('good');
    }
}

function renderAnswerReview() {
    const reviewContainer = document.getElementById('answerReview');
    if (!reviewContainer) return;

    const questions = getActiveQuestions();

    reviewContainer.innerHTML = questions.map((question, index) => {
        const selectedAnswer = quizState.selectedAnswers[index];
        const isCorrect = selectedAnswer === question.correct;
        const selectedText = selectedAnswer === null || selectedAnswer === undefined
            ? 'Not answered'
            : question.options[selectedAnswer];
        const correctText = question.options[question.correct];

        return `
            <div class="answer-review-item ${isCorrect ? 'correct' : 'incorrect'}">
                <div class="answer-review-question">${index + 1}. ${question.question}</div>
                <div class="answer-review-line">Your answer: <strong>${selectedText}</strong></div>
                <div class="answer-review-line">Correct answer: <strong>${correctText}</strong></div>
            </div>
        `;
    }).join('');
}

function animateScoreReveal(element, correct, total) {
    element.textContent = '0/' + total;
    let current = 0;
    const increment = Math.ceil(correct / 20);
    
    const counter = setInterval(() => {
        current += increment;
        if (current >= correct) {
            element.textContent = `${correct}/${total}`;
            clearInterval(counter);
        } else {
            element.textContent = `${current}/${total}`;
        }
    }, 30);
}

function celebrateScore(level) {
    if (window.confettiManager) {
        const particleCount = level === 'perfect' ? 80 : level === 'excellent' ? 60 : 40;
        for (let i = 0; i < particleCount / 10; i++) {
            setTimeout(() => {
                window.confettiManager.createConfetti(10);
            }, i * 100);
        }
    }
}

/**
 * Set the results emoji based on score
 */
function setResultsEmoji(percentage) {
    let emoji = '📚';
    
    if (percentage >= 80) {
        emoji = '🏆';
    } else if (percentage >= 60) {
        emoji = '👍';
    } else if (percentage >= 40) {
        emoji = '💪';
    }
    
    domElements.scoreEmoji.textContent = emoji;
}

/**
 * Set the results message based on score
 */
function setResultsMessage(percentage) {
    let message = '';
    
    if (percentage >= 90) {
        message = 'Outstanding! You got an incredible score! 🌟';
    } else if (percentage >= 80) {
        message = 'Excellent! You got a great score! Keep it up! 🎯';
    } else if (percentage >= 70) {
        message = 'Good job! You did well. Practice makes perfect! 📚';
    } else if (percentage >= 60) {
        message = 'Nice effort! Keep practicing to improve further! 💪';
    } else if (percentage >= 40) {
        message = 'Keep learning! You\'re on the right track. 🚀';
    } else {
        message = 'Great effort! Don\'t give up, try again! 💪';
    }
    
    domElements.scoreMessage.textContent = message;
}

/**
 * Restart the quiz
 */
function restartQuiz() {
    // Reset state
    quizState.currentQuestion = 0;
    quizState.score = 0;
    quizState.selectedAnswers = new Array(quizState.currentQuizQuestions.length).fill(null);
    quizState.timeLeft = 15;
    clearTimeout(quizState.answerAdvanceTimeout);
    quizState.isAnswered = false;
    quizState.isQuizActive = false;
    
    // Clear timer
    if (quizState.timerInterval) {
        clearInterval(quizState.timerInterval);
    }
    
    // Hide score screen, show welcome screen
    domElements.scoreScreen.classList.add('hidden');
    document.getElementById('welcomeScreen').classList.remove('hidden');
    
    // Add ripple effect
    addRippleEffect(domElements.restartBtn);
}

// ==========================================
// PROGRESS & UI UPDATE FUNCTIONS
// ==========================================

/**
 * Update progress bar and percentage
 */
function updateProgress() {
    const totalQuestions = getActiveQuestions().length;
    const progress = totalQuestions === 0 ? 0 : ((quizState.currentQuestion + 1) / totalQuestions) * 100;
    domElements.progressCompleted.style.width = progress + '%';
    domElements.progressPercentage.textContent = Math.round(progress) + '%';
    domElements.totalQuestionsDisplay.textContent = totalQuestions;
}

/**
 * Update current score display during quiz
 */
function updateCurrentScoreDisplay() {
    const questions = getActiveQuestions();

    // Calculate current score based on answers given so far
    let currentScore = 0;
    for (let i = 0; i <= quizState.currentQuestion; i++) {
        if (questions[i] && quizState.selectedAnswers[i] === questions[i].correct) {
            currentScore++;
        }
    }
    
    domElements.currentScoreDisplay.textContent = currentScore;
    domElements.maxScoreDisplay.textContent = questions.length;
}

/**
 * Update button disabled states
 */
function updateButtonStates() {
    // Previous button
    domElements.prevBtn.disabled = quizState.currentQuestion === 0;
    
    // Next button
    const isAnswered = quizState.selectedAnswers[quizState.currentQuestion] !== null;
    domElements.nextBtn.disabled = !isAnswered;
}

// ==========================================
// TIMER FUNCTIONS
// ==========================================

/**
 * Start the timer for current question
 */
function startTimer() {
    quizState.timerInterval = setInterval(() => {
        quizState.timeLeft--;
        domElements.timerValue.textContent = quizState.timeLeft;
        
        // Add critical class when time is low
        if (quizState.timeLeft <= 10) {
            domElements.timerElement.classList.add('critical');
        } else {
            domElements.timerElement.classList.remove('critical');
        }
        
        // Auto-advance to next question when time runs out
        if (quizState.timeLeft <= 0) {
            if (quizState.isQuizActive) {
                nextQuestion();
            }
        }
    }, 1000);
}

/**
 * Reset the timer for new question
 */
function resetTimer() {
    clearInterval(quizState.timerInterval);
    quizState.timeLeft = 15;
    domElements.timerValue.textContent = quizState.timeLeft;
    domElements.timerElement.classList.remove('critical');
    startTimer();
}

// ==========================================
// VISUAL EFFECTS
// ==========================================

/**
 * Add ripple effect to button on click
 */
function addRippleEffect(element) {
    if (!element) return;
    
    // Remove previous ripple if exists
    const previousRipple = element.querySelector('.ripple');
    if (previousRipple) {
        previousRipple.remove();
    }
    
    // Get click coordinates
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const clickEvent = typeof window !== 'undefined' && window.event && 'clientX' in window.event
        ? window.event
        : null;
    const x = clickEvent ? clickEvent.clientX - rect.left : rect.width / 2;
    const y = clickEvent ? clickEvent.clientY - rect.top : rect.height / 2;
    
    // Create ripple element
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (x - size / 2) + 'px';
    ripple.style.top = (y - size / 2) + 'px';
    
    // Add ripple to element and remove after animation
    element.appendChild(ripple);
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

/**
 * Add click event to options for ripple effect
 */
function enhanceClickEffects() {
    const options = domElements.optionsContainer.querySelectorAll('.option');
    options.forEach(option => {
        option.addEventListener('click', function(e) {
            addRippleEffect(this);
        });
    });
}

// ==========================================
// KEYBOARD NAVIGATION
// ==========================================

/**
 * Handle keyboard navigation
 */
function handleKeyboardNavigation(event) {
    if (!quizState.isQuizActive) return;
    
    const key = event.key.toLowerCase();
    
    // Number keys (1-4) to select answer
    if (key >= '1' && key <= '4') {
        const optionIndex = parseInt(key) - 1;
        if (optionIndex < 4) {
            selectAnswer(optionIndex);
        }
    }
    
    // Arrow keys for navigation
    if (key === 'arrowright' && !domElements.nextBtn.disabled) {
        nextQuestion();
    }
    if (key === 'arrowleft' && !domElements.prevBtn.disabled) {
        prevQuestion();
    }
    
    // Enter key to advance
    if (key === 'enter' && !domElements.nextBtn.disabled) {
        nextQuestion();
    }
}

// Add keyboard event listener
document.addEventListener('keydown', handleKeyboardNavigation);

// ==========================================
// ACCESSIBILITY ENHANCEMENTS
// ==========================================

/**
 * Announce quiz status to screen readers
 */
function announceStatus(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.textContent = message;
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        announcement.remove();
    }, 1000);
}

// ==========================================
// INITIALIZATION ON PAGE LOAD
// ==========================================

/**
 * Run initialization when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function() {
    initializeQuiz();
    enhanceClickEffects();
    
    // Expose quiz state for browser debugging.
    window.quizState = quizState;
    window.loadQuestion = loadQuestion;
    window.startTimer = startTimer;
});
