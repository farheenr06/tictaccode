// Student Dashboard Management
class StudentDashboard {
    constructor() {
        this.studentData = null;
        this.offlineData = [];
        this.init();
    }

    init() {
        this.loadStudentData();
        this.setupEventListeners();
        this.loadProgress();
        this.loadAchievements();
        this.checkOfflineMode();
    }

    loadStudentData() {
        // Get session data
        const session = JSON.parse(localStorage.getItem('userSession'));
        if (!session || session.userType !== 'student') {
            window.location.href = 'index.html';
            return;
        }

        this.studentData = session.userData;
        this.updateUIWithStudentData();
    }

    updateUIWithStudentData() {
        // Update student name and level
        const studentNameElement = document.getElementById('student-name');
        if (studentNameElement) {
            studentNameElement.textContent = this.studentData.name;
        }

        // Update progress cards
        document.getElementById('total-badges').textContent = this.studentData.badges || 5;
        document.getElementById('village-buildings').textContent = this.studentData.villageBuildings || 3;
        document.getElementById('quiz-streak').textContent = this.studentData.streakDays || 7;
    }

    setupEventListeners() {
        // Online/offline event listeners
        window.addEventListener('online', () => {
            this.handleOnlineStatus(true);
        });

        window.addEventListener('offline', () => {
            this.handleOnlineStatus(false);
        });
    }

    loadProgress() {
        // Load progress from localStorage or initialize default values
        const savedProgress = JSON.parse(localStorage.getItem(`student_progress_${this.studentData.id}`) || '{}');
        
        const defaultProgress = {
            villageProgress: 60,
            battleWins: 12,
            battleLosses: 3,
            experimentsCompleted: 2,
            totalExperiments: 3,
            lastUpdated: new Date().toISOString()
        };

        this.progress = { ...defaultProgress, ...savedProgress };
        this.updateProgressDisplay();
    }

    updateProgressDisplay() {
        // Update village progress
        const villageProgressBar = document.querySelector('.village-mode .progress-fill');
        if (villageProgressBar) {
            villageProgressBar.style.width = `${this.progress.villageProgress}%`;
        }

        // Update battle stats
        const winsElement = document.querySelector('.battle-mode .stat-number');
        if (winsElement) {
            winsElement.textContent = this.progress.battleWins;
        }

        // Update experiment icons
        this.updateExperimentIcons();
    }

    updateExperimentIcons() {
        const experimentIcons = document.querySelectorAll('.experiment-icon');
        experimentIcons.forEach((icon, index) => {
            if (index < this.progress.experimentsCompleted) {
                icon.classList.remove('incomplete');
            } else {
                icon.classList.add('incomplete');
            }
        });
    }

    loadAchievements() {
        // Load recent achievements
        const savedAchievements = JSON.parse(localStorage.getItem(`student_achievements_${this.studentData.id}`) || '[]');
        
        if (savedAchievements.length === 0) {
            // Initialize default achievements
            const defaultAchievements = [
                {
                    id: 'circuit-master',
                    icon: 'fas fa-bolt',
                    title: 'Circuit Master',
                    description: 'Completed the Circuit Lab experiment',
                    timeAgo: '2 hours ago',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
                },
                {
                    id: 'botanist',
                    icon: 'fas fa-leaf',
                    title: 'Young Botanist',
                    description: 'Mastered photosynthesis concepts',
                    timeAgo: '1 day ago',
                    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
                }
            ];
            
            localStorage.setItem(`student_achievements_${this.studentData.id}`, JSON.stringify(defaultAchievements));
            this.achievements = defaultAchievements;
        } else {
            this.achievements = savedAchievements;
        }
    }

    saveProgress() {
        // Save progress to localStorage
        this.progress.lastUpdated = new Date().toISOString();
        localStorage.setItem(`student_progress_${this.studentData.id}`, JSON.stringify(this.progress));

        // If offline, save to offline data for later sync
        if (!navigator.onLine) {
            this.saveOfflineData({
                type: 'progress_update',
                studentId: this.studentData.id,
                progress: this.progress
            });
        }
    }

    addAchievement(achievementData) {
        const newAchievement = {
            id: achievementData.id || Date.now().toString(),
            icon: achievementData.icon,
            title: achievementData.title,
            description: achievementData.description,
            timeAgo: 'Just now',
            timestamp: new Date().toISOString()
        };

        this.achievements.unshift(newAchievement);
        
        // Keep only last 10 achievements
        if (this.achievements.length > 10) {
            this.achievements = this.achievements.slice(0, 10);
        }

        localStorage.setItem(`student_achievements_${this.studentData.id}`, JSON.stringify(this.achievements));
        
        // Show achievement notification
        this.showAchievementNotification(newAchievement);
    }

    showAchievementNotification(achievement) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">
                    <i class="${achievement.icon}"></i>
                </div>
                <div class="notification-text">
                    <h4>Achievement Unlocked!</h4>
                    <p>${achievement.title}</p>
                </div>
            </div>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #fbbf24, #f59e0b);
            color: white;
            padding: 16px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            animation: slideInRight 0.5s ease-out;
            max-width: 300px;
        `;

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.5s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 500);
        }, 5000);
    }

    checkOfflineMode() {
        if (!navigator.onLine) {
            this.showOfflineIndicator();
        }
    }

    handleOnlineStatus(isOnline) {
        if (isOnline) {
            this.hideOfflineIndicator();
            this.syncOfflineData();
        } else {
            this.showOfflineIndicator();
        }
    }

    showOfflineIndicator() {
        let indicator = document.querySelector('.offline-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.className = 'offline-indicator';
            indicator.innerHTML = `
                <i class="fas fa-wifi-slash"></i>
                <span>You're offline. Changes will sync when connection is restored.</span>
            `;
            indicator.style.cssText = `
                position: fixed;
                bottom: 20px;
                left: 20px;
                right: 20px;
                background: #374151;
                color: white;
                padding: 12px 16px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
                z-index: 1000;
                animation: slideInUp 0.3s ease-out;
            `;
            document.body.appendChild(indicator);
        }
    }

    hideOfflineIndicator() {
        const indicator = document.querySelector('.offline-indicator');
        if (indicator) {
            indicator.style.animation = 'slideOutDown 0.3s ease-out';
            setTimeout(() => {
                if (indicator.parentNode) {
                    indicator.remove();
                }
            }, 300);
        }
    }

    saveOfflineData(data) {
        this.offlineData.push({
            ...data,
            timestamp: new Date().toISOString()
        });
        
        localStorage.setItem(`offline_data_${this.studentData.id}`, JSON.stringify(this.offlineData));
    }

    async syncOfflineData() {
        const offlineData = JSON.parse(localStorage.getItem(`offline_data_${this.studentData.id}`) || '[]');
        
        if (offlineData.length > 0) {
            try {
                // Simulate API sync
                console.log('Syncing offline data:', offlineData);
                
                // Clear offline data after successful sync
                localStorage.removeItem(`offline_data_${this.studentData.id}`);
                this.offlineData = [];
                
                // Show sync success message
                this.showSyncMessage('Data synchronized successfully!', 'success');
            } catch (error) {
                console.error('Error syncing offline data:', error);
                this.showSyncMessage('Sync failed. Will retry later.', 'error');
            }
        }
    }

    showSyncMessage(message, type) {
        const syncMessage = document.createElement('div');
        syncMessage.className = `sync-message ${type}`;
        syncMessage.textContent = message;
        
        const bgColor = type === 'success' ? '#10b981' : '#ef4444';
        syncMessage.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
        `;
        
        document.body.appendChild(syncMessage);
        
        setTimeout(() => {
            syncMessage.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (syncMessage.parentNode) {
                    syncMessage.remove();
                }
            }, 300);
        }, 3000);
    }

    // Method to be called when completing activities
    completeActivity(activityType, details) {
        switch (activityType) {
            case 'quiz':
                this.handleQuizCompletion(details);
                break;
            case 'experiment':
                this.handleExperimentCompletion(details);
                break;
            case 'battle':
                this.handleBattleCompletion(details);
                break;
        }
        
        this.saveProgress();
    }

    handleQuizCompletion(details) {
        this.progress.villageProgress = Math.min(100, this.progress.villageProgress + 10);
        
        if (details.score >= 80 && !this.hasAchievement('quiz-master')) {
            this.addAchievement({
                id: 'quiz-master',
                icon: 'fas fa-brain',
                title: 'Quiz Master',
                description: 'Scored 80% or higher on a quiz'
            });
        }
    }

    handleExperimentCompletion(details) {
        this.progress.experimentsCompleted = Math.min(this.progress.totalExperiments, 
            this.progress.experimentsCompleted + 1);
        
        if (details.experimentType === 'circuit' && !this.hasAchievement('circuit-master')) {
            this.addAchievement({
                id: 'circuit-master',
                icon: 'fas fa-bolt',
                title: 'Circuit Master',
                description: 'Successfully completed a circuit experiment'
            });
        }
    }

    handleBattleCompletion(details) {
        if (details.won) {
            this.progress.battleWins++;
            
            if (this.progress.battleWins >= 10 && !this.hasAchievement('warrior')) {
                this.addAchievement({
                    id: 'warrior',
                    icon: 'fas fa-sword',
                    title: 'Knowledge Warrior',
                    description: 'Won 10 knowledge battles'
                });
            }
        } else {
            this.progress.battleLosses++;
        }
    }

    hasAchievement(achievementId) {
        return this.achievements.some(achievement => achievement.id === achievementId);
    }
}

// Global functions for mode opening
function openMode(modeName) {
    const modal = document.getElementById(`${modeName}-modal`);
    if (modal) {
        modal.classList.add('active');
        modal.style.display = 'flex';
        
        // Initialize mode-specific functionality
        switch (modeName) {
            case 'village':
                initializeVillageMode();
                break;
            case 'battle':
                initializeBattleMode();
                break;
            case 'lab':
                initializeLabMode();
                break;
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}

function initializeVillageMode() {
    // Village mode initialization logic
    console.log('Village mode initialized');
}

function initializeBattleMode() {
    // Battle mode initialization logic
    console.log('Battle mode initialized');
    startBattleTimer();
}

function initializeLabMode() {
    // Lab mode initialization logic
    console.log('Lab mode initialized');
    setupDragAndDrop();
}

function startBattleTimer() {
    let timeLeft = 10;
    const timerElement = document.getElementById('battle-timer');
    
    const timer = setInterval(() => {
        timerElement.textContent = timeLeft;
        timeLeft--;
        
        if (timeLeft < 0) {
            clearInterval(timer);
            // Handle timeout
            console.log('Battle timeout');
        }
    }, 1000);
}

function setupDragAndDrop() {
    const toolItems = document.querySelectorAll('.tool-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    
    toolItems.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', item.dataset.tool);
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
            
            if (toolType === acceptedType) {
                zone.classList.add('filled');
                zone.innerHTML = `<i class="fas fa-check"></i><span>Added!</span>`;
            }
            
            zone.classList.remove('drag-over');
        });
    });
}

// Initialize student dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize on student pages
    if (document.body.classList.contains('student-page')) {
        new StudentDashboard();
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.StudentDashboard = StudentDashboard;
    window.openMode = openMode;
    window.closeModal = closeModal;
}