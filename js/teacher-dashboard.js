// Teacher Dashboard Management
class TeacherDashboard {
    constructor() {
        this.teacherData = null;
        this.studentsData = [];
        this.analyticsData = {};
        this.charts = {};
        this.currentSection = 'overview';
        this.init();
    }

    init() {
        this.loadTeacherData();
        this.setupEventListeners();
        this.generateMockData();
        this.initializeCharts();
        this.setupSearch();
    }

    loadTeacherData() {
        // Get session data
        const session = JSON.parse(localStorage.getItem('userSession'));
        if (!session || session.userType !== 'teacher') {
            window.location.href = 'index.html';
            return;
        }

        this.teacherData = session.userData;
        this.updateTeacherUI();
    }

    updateTeacherUI() {
        // Update teacher name in header
        const teacherNameElement = document.querySelector('.user-name');
        if (teacherNameElement) {
            teacherNameElement.textContent = this.teacherData.name;
        }
    }

    setupEventListeners() {
        // Section navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.onclick.toString().match(/showSection\('(\w+)'\)/)[1];
                this.showSection(section);
            });
        });
    }

    generateMockData() {
        // Generate realistic student data
        this.studentsData = [
            {
                id: 'STU001',
                name: 'Raj Patel',
                level: 5,
                villageProgress: 80,
                quizAverage: 92,
                streak: 15,
                badges: ['circuit-master', 'botanist', 'physics-expert'],
                recentActivity: 'Earned Circuit Master badge',
                timeAgo: '5 minutes ago'
            },
            {
                id: 'STU002',
                name: 'Priya Sharma',
                level: 4,
                villageProgress: 65,
                quizAverage: 88,
                streak: 8,
                badges: ['circuit-master', 'botanist'],
                recentActivity: 'Unlocked Physics Workshop',
                timeAgo: '12 minutes ago'
            },
            {
                id: 'STU003',
                name: 'Arjun Kumar',
                level: 3,
                villageProgress: 45,
                quizAverage: 76,
                streak: 3,
                badges: ['circuit-master'],
                recentActivity: 'Completed Photosynthesis lab',
                timeAgo: '1 hour ago'
            },
            {
                id: 'STU004',
                name: 'Sneha Gupta',
                level: 4,
                villageProgress: 72,
                quizAverage: 84,
                streak: 11,
                badges: ['circuit-master', 'botanist'],
                recentActivity: 'Won knowledge battle',
                timeAgo: '2 hours ago'
            },
            {
                id: 'STU005',
                name: 'Vikram Singh',
                level: 3,
                villageProgress: 55,
                quizAverage: 79,
                streak: 6,
                badges: ['circuit-master'],
                recentActivity: 'Completed Chemistry quiz',
                timeAgo: '3 hours ago'
            }
        ];

        // Generate analytics data
        this.analyticsData = {
            totalStudents: 25,
            averageScore: 87,
            activeStreaks: 12,
            buildingsUnlocked: 75,
            performanceData: [78, 82, 85, 83, 87, 89, 91],
            modeEngagement: {
                village: 45,
                battle: 30,
                lab: 25
            },
            performanceDistribution: [2, 5, 8, 10, 15, 20, 18, 12, 5],
            weeklyActivity: [120, 135, 142, 138, 155, 148, 162]
        };
    }

    initializeCharts() {
        this.createPerformanceChart();
        this.createModeEngagementChart();
        this.createDistributionChart();
        this.createWeeklyActivityChart();
    }

    createPerformanceChart() {
        const canvas = document.getElementById('performanceChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.charts.performance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7'],
                datasets: [{
                    label: 'Average Score (%)',
                    data: this.analyticsData.performanceData,
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#2563eb',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        grid: {
                            color: '#e5e7eb'
                        },
                        ticks: {
                            callback: function(value) {
                                return value + '%';
                            }
                        }
                    },
                    x: {
                        grid: {
                            color: '#e5e7eb'
                        }
                    }
                }
            }
        });
    }

    createModeEngagementChart() {
        const canvas = document.getElementById('modeChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.charts.modeEngagement = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['STEM Village', 'Knowledge Battle', 'Virtual Lab'],
                datasets: [{
                    data: [45, 30, 25],
                    backgroundColor: [
                        '#22c55e',
                        '#ef4444',
                        '#06b6d4'
                    ],
                    borderWidth: 0,
                    cutout: '60%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            usePointStyle: true,
                            padding: 20
                        }
                    }
                }
            }
        });
    }

    createDistributionChart() {
        const canvas = document.getElementById('distributionChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.charts.distribution = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61-70', '71-80', '81-90', '91-100'],
                datasets: [{
                    label: 'Number of Students',
                    data: this.analyticsData.performanceDistribution,
                    backgroundColor: '#3b82f6',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#e5e7eb'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    createWeeklyActivityChart() {
        const canvas = document.getElementById('activityChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        this.charts.weeklyActivity = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Activities Completed',
                    data: this.analyticsData.weeklyActivity,
                    backgroundColor: '#14b8a6',
                    borderRadius: 6,
                    barThickness: 20
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#e5e7eb'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="showSection('${sectionName}')"]`)?.classList.add('active');

        // Show/hide sections
        document.querySelectorAll('.dashboard-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${sectionName}-section`)?.classList.add('active');

        this.currentSection = sectionName;

        // Refresh charts when analytics section is shown
        if (sectionName === 'analytics') {
            setTimeout(() => this.refreshCharts(), 100);
        }
    }

    refreshCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.resize();
            }
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('student-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterStudents(e.target.value);
            });
        }
    }

    filterStudents(searchTerm) {
        const studentCards = document.querySelectorAll('.student-card');
        const term = searchTerm.toLowerCase();

        studentCards.forEach(card => {
            const studentName = card.querySelector('.student-info h4').textContent.toLowerCase();
            const studentId = card.querySelector('.student-id').textContent.toLowerCase();

            if (studentName.includes(term) || studentId.includes(term)) {
                card.style.display = 'block';
                card.style.animation = 'fadeInUp 0.3s ease-out';
            } else {
                card.style.display = 'none';
            }
        });
    }

    exportData() {
        // Create CSV data
        const csvData = this.generateCSVData();
        
        // Create and download file
        const blob = new Blob([csvData], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `student_progress_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        URL.revokeObjectURL(url);
        
        // Show success message
        this.showExportSuccess();
    }

    generateCSVData() {
        const headers = ['Student ID', 'Name', 'Level', 'Village Progress (%)', 'Quiz Average (%)', 'Streak (Days)', 'Badges Count', 'Recent Activity'];
        const rows = [headers.join(',')];

        this.studentsData.forEach(student => {
            const row = [
                student.id,
                student.name,
                student.level,
                student.villageProgress,
                student.quizAverage,
                student.streak,
                student.badges.length,
                `"${student.recentActivity}"`
            ];
            rows.push(row.join(','));
        });

        return rows.join('\n');
    }

    showExportSuccess() {
        const message = document.createElement('div');
        message.className = 'export-success';
        message.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>Data exported successfully!</span>
        `;
        message.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 12px 16px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: 500;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        `;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (message.parentNode) {
                    message.remove();
                }
            }, 300);
        }, 3000);
    }

    filterLeaderboard(filterType) {
        // Update filter button states
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[onclick="filterLeaderboard('${filterType}')"]`)?.classList.add('active');

        // Update leaderboard data based on filter
        this.updateLeaderboardDisplay(filterType);
    }

    updateLeaderboardDisplay(filterType) {
        // In a real application, this would fetch different data based on the filter
        const leaderboardData = this.getLeaderboardData(filterType);
        
        // Update podium
        this.updatePodium(leaderboardData.slice(0, 3));
        
        // Update list
        this.updateLeaderboardList(leaderboardData.slice(3));
    }

    getLeaderboardData(filterType) {
        // Mock data - in real app, this would come from API
        const baseData = [
            { name: 'Raj Patel', score: 3120, rank: 1 },
            { name: 'Priya Sharma', score: 2850, rank: 2 },
            { name: 'Arjun Kumar', score: 2450, rank: 3 },
            { name: 'Sneha Gupta', score: 2200, rank: 4 },
            { name: 'Vikram Singh', score: 1980, rank: 5 },
            { name: 'Anita Joshi', score: 1750, rank: 6 }
        ];

        // Modify scores based on filter type
        if (filterType === 'weekly') {
            return baseData.map(student => ({
                ...student,
                score: Math.floor(student.score * 0.3)
            }));
        } else if (filterType === 'badges') {
            return baseData.map(student => ({
                ...student,
                score: Math.floor(student.score / 500) // Convert to badge count
            }));
        }
        
        return baseData;
    }

    updatePodium(topThree) {
        const podiumPlaces = document.querySelectorAll('.podium-place');
        
        // Rearrange for podium display (2nd, 1st, 3rd)
        const podiumOrder = [1, 0, 2]; // indices for 2nd, 1st, 3rd place
        
        podiumOrder.forEach((dataIndex, podiumIndex) => {
            if (topThree[dataIndex] && podiumPlaces[podiumIndex]) {
                const student = topThree[dataIndex];
                const nameElement = podiumPlaces[podiumIndex].querySelector('h4');
                const scoreElement = podiumPlaces[podiumIndex].querySelector('.podium-score');
                
                if (nameElement) nameElement.textContent = student.name;
                if (scoreElement) scoreElement.textContent = `${student.score} pts`;
            }
        });
    }

    updateLeaderboardList(remainingStudents) {
        const listContainer = document.querySelector('.leaderboard-list');
        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        
        remainingStudents.forEach(student => {
            const listItem = document.createElement('div');
            listItem.className = 'leaderboard-item';
            listItem.innerHTML = `
                <span class="rank">${student.rank}</span>
                <div class="student-info">
                    <div class="student-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <span class="student-name">${student.name}</span>
                </div>
                <span class="score">${student.score} pts</span>
            `;
            listContainer.appendChild(listItem);
        });
    }
}

// Global functions for teacher dashboard
function showSection(sectionName) {
    if (window.teacherDashboard) {
        window.teacherDashboard.showSection(sectionName);
    }
}

function exportData() {
    if (window.teacherDashboard) {
        window.teacherDashboard.exportData();
    }
}

function filterLeaderboard(filterType) {
    if (window.teacherDashboard) {
        window.teacherDashboard.filterLeaderboard(filterType);
    }
}

// Initialize teacher dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('teacher-page')) {
        window.teacherDashboard = new TeacherDashboard();
    }
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.TeacherDashboard = TeacherDashboard;
    window.showSection = showSection;
    window.exportData = exportData;
    window.filterLeaderboard = filterLeaderboard;
}