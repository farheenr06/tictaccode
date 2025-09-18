// Game Modes Implementation
class GameModes {
    constructor() {
        this.currentMode = null;
        this.gameState = {
            village: {
                score: 0,
                currentQuestion: 0,
                totalQuestions: 10,
                correctAnswers: 0,
                unlockedBuildings: ['lab', 'farm', 'workshop']
            },
            battle: {
                playerHealth: 100,
                opponentHealth: 100,
                timeLeft: 10,
                currentQuestion: 0,
                playerScore: 0,
                opponentScore: 0,
                timer: null
            },
            lab: {
                currentExperiment: 'circuit',
                componentsPlaced: {},
                experimentRunning: false
            }
        };
        
        this.questions = {
            science: [
                {
                    question: "What is the chemical symbol for water?",
                    options: ["CO₂", "H₂O", "O₂", "NaCl"],
                    correct: 1,
                    subject: "chemistry"
                },
                {
                    question: "Which planet is known as the Red Planet?",
                    options: ["Venus", "Mars", "Jupiter", "Saturn"],
                    correct: 1,
                    subject: "astronomy"
                },
                {
                    question: "What is the powerhouse of the cell?",
                    options: ["Nucleus", "Mitochondria", "Ribosome", "Cytoplasm"],
                    correct: 1,
                    subject: "biology"
                },
                {
                    question: "What force pulls objects toward Earth?",
                    options: ["Magnetism", "Friction", "Gravity", "Inertia"],
                    correct: 2,
                    subject: "physics"
                },
                {
                    question: "What gas do plants absorb from the atmosphere?",
                    options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
                    correct: 2,
                    subject: "biology"
                }
            ]
        };
    }

    initializeMode(modeName) {
        this.currentMode = modeName;
        
        switch (modeName) {
            case 'village':
                this.initializeVillageMode();
                break;
            case 'battle':
                this.initializeBattleMode();
                break;
            case 'lab':
                this.initializeLabMode();
                break;
        }
    }

    // Village Mode Implementation
    initializeVillageMode() {
        this.resetVillageState();
        this.loadVillageProgress();
        this.displayVillageQuestion();
    }

    resetVillageState() {
        this.gameState.village.currentQuestion = 0;
        this.gameState.village.score = 0;
        this.gameState.village.correctAnswers = 0;
        this.updateVillageScore();
    }

    loadVillageProgress() {
        const savedProgress = JSON.parse(localStorage.getItem('villageProgress') || '{}');
        this.gameState.village = { ...this.gameState.village, ...savedProgress };
        this.updateVillageBuildings();
    }

    displayVillageQuestion() {
        const questions = this.questions.science;
        const currentQ = this.gameState.village.currentQuestion;
        
        if (currentQ >= questions.length) {
            // Quiz completed
            this.completeVillageQuiz();
            return;
        }

        const question = questions[currentQ];
        const questionElement = document.querySelector('.question-card h4');
        const optionsContainer = document.querySelector('.quiz-options');
        const progressElement = document.querySelector('.quiz-progress span');

        if (questionElement) {
            questionElement.textContent = question.question;
        }

        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            question.options.forEach((option, index) => {
                const button = document.createElement('button');
                button.className = 'quiz-option';
                button.textContent = option;
                button.onclick = () => this.selectQuizAnswer(button, index === question.correct);
                optionsContainer.appendChild(button);
            });
        }

        if (progressElement) {
            progressElement.textContent = `Question ${currentQ + 1} of ${this.gameState.village.totalQuestions}`;
        }
    }

    selectQuizAnswer(button, isCorrect) {
        // Disable all options
        const allOptions = document.querySelectorAll('.quiz-option');
        allOptions.forEach(option => {
            option.disabled = true;
            option.style.pointerEvents = 'none';
        });

        // Show correct/incorrect feedback
        if (isCorrect) {
            button.classList.add('correct');
            this.gameState.village.correctAnswers++;
            this.gameState.village.score += 10;
            this.playSuccessSound();
        } else {
            button.classList.add('incorrect');
            // Highlight correct answer
            const correctIndex = this.questions.science[this.gameState.village.currentQuestion].correct;
            allOptions[correctIndex].classList.add('correct');
            this.playErrorSound();
        }

        this.updateVillageScore();

        // Move to next question after delay
        setTimeout(() => {
            this.gameState.village.currentQuestion++;
            this.displayVillageQuestion();
        }, 2000);
    }

    updateVillageScore() {
        const scoreElement = document.getElementById('quiz-score');
        if (scoreElement) {
            scoreElement.textContent = this.gameState.village.score;
        }
    }

    completeVillageQuiz() {
        const percentage = (this.gameState.village.correctAnswers / this.gameState.village.totalQuestions) * 100;
        
        // Show completion message
        const questionCard = document.querySelector('.question-card');
        if (questionCard) {
            questionCard.innerHTML = `
                <div class="quiz-completion">
                    <h3>Quiz Complete!</h3>
                    <p>You got ${this.gameState.village.correctAnswers} out of ${this.gameState.village.totalQuestions} correct!</p>
                    <p>Score: ${percentage.toFixed(0)}%</p>
                    ${percentage >= 80 ? '<p class="success">🎉 Excellent! You unlocked a new building!</p>' : '<p class="try-again">Keep practicing to unlock new buildings!</p>'}
                    <button onclick="this.resetVillageQuiz()" class="quiz-option">Try Again</button>
                </div>
            `;
        }

        // Unlock new building if performance is good
        if (percentage >= 80) {
            this.unlockNewBuilding();
        }

        // Save progress
        this.saveVillageProgress();
        
        // Update student dashboard
        if (window.studentDashboard) {
            window.studentDashboard.completeActivity('quiz', {
                score: percentage,
                correctAnswers: this.gameState.village.correctAnswers,
                totalQuestions: this.gameState.village.totalQuestions
            });
        }
    }

    unlockNewBuilding() {
        const lockedBuildings = document.querySelectorAll('.village-building.locked');
        if (lockedBuildings.length > 0) {
            const nextBuilding = lockedBuildings[0];
            nextBuilding.classList.remove('locked');
            nextBuilding.classList.add('built');
            
            // Add to unlocked buildings list
            const buildingType = nextBuilding.dataset.building;
            this.gameState.village.unlockedBuildings.push(buildingType);
            
            this.showBuildingUnlockedAnimation(nextBuilding);
        }
    }

    showBuildingUnlockedAnimation(building) {
        building.style.animation = 'bounceIn 1s ease-out';
        
        // Show notification
        const notification = document.createElement('div');
        notification.className = 'building-unlocked-notification';
        notification.innerHTML = `
            <i class="fas fa-trophy"></i>
            <span>New Building Unlocked!</span>
        `;
        notification.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #fbbf24, #f59e0b);
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            font-weight: bold;
            animation: bounceIn 0.5s ease-out;
            z-index: 10;
        `;
        
        building.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
            building.style.animation = '';
        }, 3000);
    }

    saveVillageProgress() {
        localStorage.setItem('villageProgress', JSON.stringify(this.gameState.village));
    }

    updateVillageBuildings() {
        const buildings = document.querySelectorAll('.village-building');
        buildings.forEach(building => {
            const buildingType = building.dataset.building;
            if (this.gameState.village.unlockedBuildings.includes(buildingType)) {
                building.classList.remove('locked');
                building.classList.add('built');
            }
        });
    }

    // Battle Mode Implementation
    initializeBattleMode() {
        this.resetBattleState();
        this.startBattle();
    }

    resetBattleState() {
        this.gameState.battle = {
            playerHealth: 100,
            opponentHealth: 100,
            timeLeft: 10,
            currentQuestion: 0,
            playerScore: 0,
            opponentScore: 0,
            timer: null
        };
        
        this.updateBattleUI();
    }

    startBattle() {
        this.displayBattleQuestion();
        this.startBattleTimer();
    }

    displayBattleQuestion() {
        const questions = this.questions.science;
        const randomIndex = Math.floor(Math.random() * questions.length);
        const question = questions[randomIndex];

        const questionElement = document.getElementById('battle-question-text');
        const optionsContainer = document.querySelector('.battle-options');

        if (questionElement) {
            questionElement.textContent = question.question;
        }

        if (optionsContainer) {
            optionsContainer.innerHTML = '';
            question.options.forEach((option, index) => {
                const button = document.createElement('button');
                button.className = 'battle-option';
                button.textContent = option;
                button.onclick = () => this.selectBattleAnswer(button, index === question.correct);
                optionsContainer.appendChild(button);
            });
        }

        // Store current question for validation
        this.currentBattleQuestion = question;
    }

    startBattleTimer() {
        this.gameState.battle.timeLeft = 10;
        const timerElement = document.getElementById('battle-timer');

        this.gameState.battle.timer = setInterval(() => {
            this.gameState.battle.timeLeft--;
            if (timerElement) {
                timerElement.textContent = this.gameState.battle.timeLeft;
            }

            if (this.gameState.battle.timeLeft <= 0) {
                clearInterval(this.gameState.battle.timer);
                this.handleBattleTimeout();
            }
        }, 1000);
    }

    selectBattleAnswer(button, isCorrect) {
        clearInterval(this.gameState.battle.timer);
        
        // Disable all options
        const allOptions = document.querySelectorAll('.battle-option');
        allOptions.forEach(option => option.disabled = true);

        if (isCorrect) {
            button.style.background = '#10b981';
            this.gameState.battle.playerScore += 10;
            this.gameState.battle.opponentHealth -= 20;
            this.playSuccessSound();
        } else {
            button.style.background = '#ef4444';
            this.gameState.battle.playerHealth -= 15;
            this.playErrorSound();
        }

        // Simulate opponent answer (random for demo)
        const opponentCorrect = Math.random() > 0.3; // 70% chance opponent is correct
        if (opponentCorrect) {
            this.gameState.battle.opponentScore += 8;
            this.gameState.battle.playerHealth -= 10;
        } else {
            this.gameState.battle.opponentHealth -= 15;
        }

        this.updateBattleUI();

        // Check for battle end
        if (this.gameState.battle.playerHealth <= 0 || this.gameState.battle.opponentHealth <= 0) {
            setTimeout(() => this.endBattle(), 1000);
        } else {
            // Next question
            setTimeout(() => {
                this.displayBattleQuestion();
                this.startBattleTimer();
            }, 2000);
        }
    }

    handleBattleTimeout() {
        // Player didn't answer in time
        this.gameState.battle.playerHealth -= 25;
        this.gameState.battle.opponentScore += 5;
        
        this.updateBattleUI();
        
        if (this.gameState.battle.playerHealth <= 0) {
            this.endBattle();
        } else {
            setTimeout(() => {
                this.displayBattleQuestion();
                this.startBattleTimer();
            }, 1500);
        }
    }

    updateBattleUI() {
        // Update health bars
        const playerHealthBar = document.getElementById('player-health');
        const opponentHealthBar = document.getElementById('opponent-health');
        const playerScoreElement = document.getElementById('player-battle-score');
        const opponentScoreElement = document.getElementById('opponent-score');

        if (playerHealthBar) {
            playerHealthBar.style.width = `${Math.max(0, this.gameState.battle.playerHealth)}%`;
        }
        if (opponentHealthBar) {
            opponentHealthBar.style.width = `${Math.max(0, this.gameState.battle.opponentHealth)}%`;
        }
        if (playerScoreElement) {
            playerScoreElement.textContent = this.gameState.battle.playerScore;
        }
        if (opponentScoreElement) {
            opponentScoreElement.textContent = this.gameState.battle.opponentScore;
        }
    }

    endBattle() {
        clearInterval(this.gameState.battle.timer);
        
        const playerWon = this.gameState.battle.playerHealth > this.gameState.battle.opponentHealth;
        const battleResult = document.createElement('div');
        battleResult.className = 'battle-result';
        battleResult.innerHTML = `
            <div class="result-content">
                <h2>${playerWon ? '🏆 Victory!' : '💪 Good Fight!'}</h2>
                <p>Your Score: ${this.gameState.battle.playerScore}</p>
                <p>Opponent Score: ${this.gameState.battle.opponentScore}</p>
                <button onclick="closeModal('battle-modal')" class="battle-option">Continue</button>
            </div>
        `;
        
        battleResult.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            text-align: center;
            z-index: 10;
        `;
        
        const battleModal = document.getElementById('battle-modal');
        if (battleModal) {
            battleModal.appendChild(battleResult);
        }

        // Update student progress
        if (window.studentDashboard) {
            window.studentDashboard.completeActivity('battle', {
                won: playerWon,
                playerScore: this.gameState.battle.playerScore,
                opponentScore: this.gameState.battle.opponentScore
            });
        }
    }

    // Lab Mode Implementation
    initializeLabMode() {
        this.setupDragAndDrop();
        this.loadExperiment('circuit');
    }

    loadExperiment(experimentType) {
        this.gameState.lab.currentExperiment = experimentType;
        
        // Update experiment button states
        document.querySelectorAll('.experiment-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="loadExperiment('${experimentType}')"]`)?.classList.add('active');
        
        // Reset experiment area
        this.resetExperimentArea();
        
        // Load experiment-specific components
        this.loadExperimentComponents(experimentType);
    }

    loadExperimentComponents(experimentType) {
        const toolItems = document.querySelector('.tool-items');
        const experimentArea = document.getElementById('experiment-canvas');
        
        if (!toolItems || !experimentArea) return;

        const experiments = {
            circuit: {
                tools: [
                    { type: 'battery', icon: 'fas fa-battery-full', name: 'Battery' },
                    { type: 'bulb', icon: 'fas fa-lightbulb', name: 'Bulb' },
                    { type: 'wire', icon: 'fas fa-minus', name: 'Wire' },
                    { type: 'switch', icon: 'fas fa-toggle-off', name: 'Switch' }
                ],
                dropZones: [
                    { accepts: 'battery', label: 'Drop Battery Here' },
                    { accepts: 'bulb', label: 'Drop Bulb Here' },
                    { accepts: 'wire', label: 'Drop Wire Here' }
                ]
            },
            photosynthesis: {
                tools: [
                    { type: 'plant', icon: 'fas fa-seedling', name: 'Plant' },
                    { type: 'sun', icon: 'fas fa-sun', name: 'Sunlight' },
                    { type: 'water', icon: 'fas fa-tint', name: 'Water' },
                    { type: 'co2', icon: 'fas fa-wind', name: 'CO₂' }
                ],
                dropZones: [
                    { accepts: 'plant', label: 'Place Plant Here' },
                    { accepts: 'sun', label: 'Add Sunlight' },
                    { accepts: 'water', label: 'Add Water' }
                ]
            },
            'water-cycle': {
                tools: [
                    { type: 'water', icon: 'fas fa-tint', name: 'Water' },
                    { type: 'heat', icon: 'fas fa-fire', name: 'Heat Source' },
                    { type: 'cloud', icon: 'fas fa-cloud', name: 'Cloud' },
                    { type: 'rain', icon: 'fas fa-cloud-rain', name: 'Rain' }
                ],
                dropZones: [
                    { accepts: 'water', label: 'Place Water Source' },
                    { accepts: 'heat', label: 'Add Heat Source' },
                    { accepts: 'cloud', label: 'Form Cloud' }
                ]
            }
        };

        const experiment = experiments[experimentType];
        if (!experiment) return;

        // Update tool items
        toolItems.innerHTML = '';
        experiment.tools.forEach(tool => {
            const toolElement = document.createElement('div');
            toolElement.className = 'tool-item';
            toolElement.draggable = true;
            toolElement.dataset.tool = tool.type;
            toolElement.innerHTML = `
                <i class="${tool.icon}"></i>
                <span>${tool.name}</span>
            `;
            toolItems.appendChild(toolElement);
        });

        // Update drop zones
        experimentArea.innerHTML = '';
        experiment.dropZones.forEach(zone => {
            const zoneElement = document.createElement('div');
            zoneElement.className = 'drop-zone';
            zoneElement.dataset.accepts = zone.accepts;
            zoneElement.innerHTML = `
                <i class="fas fa-plus"></i>
                <span>${zone.label}</span>
            `;
            experimentArea.appendChild(zoneElement);
        });

        // Reattach drag and drop listeners
        this.setupDragAndDrop();
    }

    setupDragAndDrop() {
        const toolItems = document.querySelectorAll('.tool-item');
        const dropZones = document.querySelectorAll('.drop-zone');

        toolItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.dataset.tool);
                item.style.opacity = '0.5';
            });

            item.addEventListener('dragend', (e) => {
                item.style.opacity = '1';
            });
        });

        dropZones.forEach(zone => {
            zone.addEventListener('dragover', (e) => {
                e.preventDefault();
                zone.classList.add('drag-over');
            });

            zone.addEventListener('dragleave', () => {
                zone.classList.remove('drag-over');
            });

            zone.addEventListener('drop', (e) => {
                e.preventDefault();
                const toolType = e.dataTransfer.getData('text/plain');
                const acceptedType = zone.dataset.accepts;

                zone.classList.remove('drag-over');

                if (toolType === acceptedType) {
                    zone.classList.add('filled');
                    zone.innerHTML = `<i class="fas fa-check"></i><span>Component Added!</span>`;
                    
                    // Store placed component
                    this.gameState.lab.componentsPlaced[acceptedType] = true;
                    
                    this.playSuccessSound();
                } else {
                    // Show error feedback
                    zone.style.background = '#fee2e2';
                    zone.style.borderColor = '#ef4444';
                    setTimeout(() => {
                        zone.style.background = '';
                        zone.style.borderColor = '';
                    }, 1000);
                    
                    this.playErrorSound();
                }
            });
        });
    }

    runExperiment() {
        const experimentType = this.gameState.lab.currentExperiment;
        const placedComponents = this.gameState.lab.componentsPlaced;
        const feedbackElement = document.getElementById('experiment-feedback');

        if (!feedbackElement) return;

        // Check if required components are placed
        const requiredComponents = this.getRequiredComponents(experimentType);
        const hasAllComponents = requiredComponents.every(component => placedComponents[component]);

        if (!hasAllComponents) {
            feedbackElement.className = 'experiment-feedback error';
            feedbackElement.textContent = 'Please place all required components before running the experiment.';
            return;
        }

        // Run experiment animation
        this.gameState.lab.experimentRunning = true;
        feedbackElement.className = 'experiment-feedback';
        feedbackElement.textContent = 'Running experiment...';

        // Simulate experiment running
        setTimeout(() => {
            this.showExperimentResults(experimentType);
        }, 2000);
    }

    getRequiredComponents(experimentType) {
        const requirements = {
            circuit: ['battery', 'bulb', 'wire'],
            photosynthesis: ['plant', 'sun', 'water'],
            'water-cycle': ['water', 'heat', 'cloud']
        };
        
        return requirements[experimentType] || [];
    }

    showExperimentResults(experimentType) {
        const feedbackElement = document.getElementById('experiment-feedback');
        const results = {
            circuit: {
                success: true,
                message: '💡 Success! The circuit is complete and the bulb lights up! Electricity flows from the battery through the wire to power the bulb.',
                explanation: 'In a complete circuit, electrical current flows in a closed loop from the positive terminal of the battery, through the wire and bulb, and back to the negative terminal.'
            },
            photosynthesis: {
                success: true,
                message: '🌱 Photosynthesis successful! The plant converts sunlight, water, and CO₂ into glucose and oxygen.',
                explanation: 'During photosynthesis, plants use chlorophyll to capture sunlight energy and convert carbon dioxide and water into glucose (food) and oxygen.'
            },
            'water-cycle': {
                success: true,
                message: '🌊 Water cycle demonstration complete! Heat causes evaporation, forming clouds that produce precipitation.',
                explanation: 'The water cycle involves evaporation (liquid to gas), condensation (gas to liquid in clouds), and precipitation (rain/snow falling back to Earth).'
            }
        };

        const result = results[experimentType];
        if (result && result.success) {
            feedbackElement.className = 'experiment-feedback success';
            feedbackElement.innerHTML = `
                <div>
                    <p><strong>${result.message}</strong></p>
                    <p style="margin-top: 8px; font-size: 14px;">${result.explanation}</p>
                </div>
            `;
            
            this.playSuccessSound();
            
            // Update student progress
            if (window.studentDashboard) {
                window.studentDashboard.completeActivity('experiment', {
                    experimentType: experimentType,
                    success: true
                });
            }
        }

        this.gameState.lab.experimentRunning = false;
    }

    resetExperiment() {
        this.gameState.lab.componentsPlaced = {};
        this.gameState.lab.experimentRunning = false;
        
        // Reset all drop zones
        const dropZones = document.querySelectorAll('.drop-zone');
        dropZones.forEach(zone => {
            zone.classList.remove('filled', 'drag-over');
            const acceptedType = zone.dataset.accepts;
            const label = zone.querySelector('span').textContent;
            zone.innerHTML = `
                <i class="fas fa-plus"></i>
                <span>${label}</span>
            `;
        });

        // Clear feedback
        const feedbackElement = document.getElementById('experiment-feedback');
        if (feedbackElement) {
            feedbackElement.className = 'experiment-feedback';
            feedbackElement.textContent = 'Set up your experiment and click "Run Experiment" to see what happens!';
        }
    }

    resetExperimentArea() {
        this.gameState.lab.componentsPlaced = {};
        
        const feedbackElement = document.getElementById('experiment-feedback');
        if (feedbackElement) {
            feedbackElement.className = 'experiment-feedback';
            feedbackElement.textContent = 'Set up your experiment and click "Run Experiment" to see what happens!';
        }
    }

    // Audio feedback (simple beep simulation)
    playSuccessSound() {
        // In a real app, you'd play an actual audio file
        console.log('🔊 Success sound');
        if ('vibrate' in navigator) {
            navigator.vibrate([100, 30, 100]);
        }
    }

    playErrorSound() {
        console.log('🔊 Error sound');
        if ('vibrate' in navigator) {
            navigator.vibrate(200);
        }
    }
}

// Global functions for game interactions
function selectQuizAnswer(button, isCorrect) {
    if (window.gameModes) {
        window.gameModes.selectQuizAnswer(button, isCorrect);
    }
}

function selectBattleAnswer(button, isCorrect) {
    if (window.gameModes) {
        window.gameModes.selectBattleAnswer(button, isCorrect);
    }
}

function loadExperiment(experimentType) {
    if (window.gameModes) {
        window.gameModes.loadExperiment(experimentType);
    }
}

function runExperiment() {
    if (window.gameModes) {
        window.gameModes.runExperiment();
    }
}

function resetExperiment() {
    if (window.gameModes) {
        window.gameModes.resetExperiment();
    }
}

// Enhanced openMode function that initializes specific game modes
function openMode(modeName) {
    const modal = document.getElementById(`${modeName}-modal`);
    if (modal) {
        modal.classList.add('active');
        modal.style.display = 'flex';
        
        // Initialize game modes if not already initialized
        if (!window.gameModes) {
            window.gameModes = new GameModes();
        }
        
        window.gameModes.initializeMode(modeName);
    }
}

// Initialize game modes when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('student-page')) {
        window.gameModes = new GameModes();
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.GameModes = GameModes;
    window.selectQuizAnswer = selectQuizAnswer;
    window.selectBattleAnswer = selectBattleAnswer;
    window.loadExperiment = loadExperiment;
    window.runExperiment = runExperiment;
    window.resetExperiment = resetExperiment;
}