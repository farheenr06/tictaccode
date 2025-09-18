// Authentication management system
class AuthManager {
    constructor() {
        this.initializeAuth();
    }

    initializeAuth() {
        this.setupLoginForms();
        this.checkExistingSession();
    }

    setupLoginForms() {
        // Tab switching functionality
        const studentTab = document.getElementById('student-tab');
        const teacherTab = document.getElementById('teacher-tab');
        const studentForm = document.getElementById('student-login-form');
        const teacherForm = document.getElementById('teacher-login-form');

        if (studentTab && teacherTab) {
            studentTab.addEventListener('click', () => {
                this.switchTab('student', studentTab, teacherTab, studentForm, teacherForm);
            });

            teacherTab.addEventListener('click', () => {
                this.switchTab('teacher', teacherTab, studentTab, teacherForm, studentForm);
            });
        }

        // Form submissions
        if (studentForm) {
            studentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleStudentLogin();
            });
        }

        if (teacherForm) {
            teacherForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTeacherLogin();
            });
        }
    }

    switchTab(type, activeTab, inactiveTab, activeForm, inactiveForm) {
        // Update tab appearance
        activeTab.classList.add('active');
        inactiveTab.classList.remove('active');

        // Switch forms
        activeForm.classList.add('active');
        inactiveForm.classList.remove('active');

        // Store current tab for persistence
        localStorage.setItem('currentLoginTab', type);
    }

    async handleStudentLogin() {
        const schoolCode = document.getElementById('school-code').value;
        const studentId = document.getElementById('student-id').value;
        const password = document.getElementById('student-password').value;

        // Basic validation
        if (!schoolCode || !studentId || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        // Show loading state
        const loginBtn = document.querySelector('.student-btn');
        this.setLoadingState(loginBtn, true);

        try {
            // Simulate API call (replace with actual authentication)
            await this.simulateLogin(1000);

            // Check credentials (demo logic)
            if (this.validateStudentCredentials(schoolCode, studentId, password)) {
                const studentData = {
                    id: studentId,
                    schoolCode: schoolCode,
                    name: this.generateStudentName(studentId),
                    level: 1,
                    badges: 5,
                    villageBuildings: 3,
                    streakDays: 7,
                    loginTime: new Date().toISOString()
                };

                // Store session data
                this.setUserSession('student', studentData);
                
                // Redirect to student dashboard
                window.location.href = 'student-home.html';
            } else {
                this.showError('Invalid credentials. Please check your school code, student ID, and password.');
            }
        } catch (error) {
            this.showError('Login failed. Please try again.');
            console.error('Student login error:', error);
        } finally {
            this.setLoadingState(loginBtn, false);
        }
    }

    async handleTeacherLogin() {
        const email = document.getElementById('teacher-email').value;
        const password = document.getElementById('teacher-password').value;

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        const loginBtn = document.querySelector('.teacher-btn');
        this.setLoadingState(loginBtn, true);

        try {
            await this.simulateLogin(1000);

            if (this.validateTeacherCredentials(email, password)) {
                const teacherData = {
                    email: email,
                    name: 'Teacher Demo',
                    role: 'educator',
                    totalStudents: 25,
                    loginTime: new Date().toISOString()
                };

                this.setUserSession('teacher', teacherData);
                window.location.href = 'teacher-dashboard.html';
            } else {
                this.showError('Invalid email or password. Please try again.');
            }
        } catch (error) {
            this.showError('Login failed. Please try again.');
            console.error('Teacher login error:', error);
        } finally {
            this.setLoadingState(loginBtn, false);
        }
    }

    validateStudentCredentials(schoolCode, studentId, password) {
        // Demo credentials validation
        return (
            schoolCode.toLowerCase() === 'demo001' &&
            studentId.toLowerCase() === 'student123' &&
            password === 'demo123'
        );
    }

    validateTeacherCredentials(email, password) {
        // Demo credentials validation
        return (
            email.toLowerCase() === 'teacher@demo.com' &&
            password === 'demo123'
        );
    }

    generateStudentName(studentId) {
        // Generate a demo name based on student ID
        const names = ['Raj Patel', 'Priya Sharma', 'Arjun Kumar', 'Sneha Gupta', 'Vikram Singh'];
        const index = studentId.charCodeAt(0) % names.length;
        return names[index];
    }

    setUserSession(userType, userData) {
        const sessionData = {
            userType: userType,
            userData: userData,
            sessionId: this.generateSessionId(),
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        };

        localStorage.setItem('userSession', JSON.stringify(sessionData));
        
        // Also store in sessionStorage for additional security
        sessionStorage.setItem('activeSession', 'true');
    }

    getUserSession() {
        try {
            const sessionData = localStorage.getItem('userSession');
            const activeSession = sessionStorage.getItem('activeSession');

            if (!sessionData || !activeSession) {
                return null;
            }

            const session = JSON.parse(sessionData);

            // Check if session is expired
            if (new Date() > new Date(session.expiresAt)) {
                this.clearSession();
                return null;
            }

            return session;
        } catch (error) {
            console.error('Error reading user session:', error);
            this.clearSession();
            return null;
        }
    }

    checkExistingSession() {
        const session = this.getUserSession();
        if (session) {
            // Redirect to appropriate dashboard if already logged in
            if (window.location.pathname === '/' || window.location.pathname.includes('index.html')) {
                if (session.userType === 'student') {
                    window.location.href = 'student-home.html';
                } else if (session.userType === 'teacher') {
                    window.location.href = 'teacher-dashboard.html';
                }
            }
        }
    }

    clearSession() {
        localStorage.removeItem('userSession');
        sessionStorage.removeItem('activeSession');
    }

    logout() {
        this.clearSession();
        window.location.href = 'index.html';
    }

    generateSessionId() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    async simulateLogin(delay) {
        return new Promise(resolve => setTimeout(resolve, delay));
    }

    setLoadingState(button, isLoading) {
        if (isLoading) {
            button.classList.add('loading');
            button.disabled = true;
        } else {
            button.classList.remove('loading');
            button.disabled = false;
        }
    }

    showError(message) {
        // Create or update error message
        let errorElement = document.querySelector('.auth-error');
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'auth-error';
            errorElement.style.cssText = `
                background: #fef2f2;
                border: 1px solid #fecaca;
                color: #dc2626;
                padding: 12px 16px;
                border-radius: 8px;
                margin-bottom: 16px;
                font-size: 14px;
                text-align: center;
                animation: fadeInUp 0.3s ease-out;
            `;
            
            const loginContainer = document.querySelector('.login-container');
            const loginHeader = document.querySelector('.login-header');
            loginContainer.insertBefore(errorElement, loginHeader.nextSibling);
        }

        errorElement.textContent = message;

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorElement.parentNode) {
                errorElement.remove();
            }
        }, 5000);
    }

    // Function to be called from global scope
    static logout() {
        const authManager = new AuthManager();
        authManager.logout();
    }

    // Offline functionality
    syncOfflineData() {
        // Check if online
        if (navigator.onLine) {
            const offlineData = localStorage.getItem('offlineUserData');
            if (offlineData) {
                try {
                    const data = JSON.parse(offlineData);
                    // Simulate sync to server
                    console.log('Syncing offline data:', data);
                    
                    // Clear offline data after successful sync
                    localStorage.removeItem('offlineUserData');
                    
                    this.showSyncSuccess();
                } catch (error) {
                    console.error('Error syncing offline data:', error);
                }
            }
        }
    }

    saveOfflineData(data) {
        const existingData = JSON.parse(localStorage.getItem('offlineUserData') || '[]');
        existingData.push({
            ...data,
            timestamp: new Date().toISOString(),
            synced: false
        });
        localStorage.setItem('offlineUserData', JSON.stringify(existingData));
    }

    showSyncSuccess() {
        console.log('Data synchronized successfully');
        // Could show a toast notification here
    }
}

// Global logout function
function logout() {
    AuthManager.logout();
}

// Password toggle functionality
function togglePassword(inputId) {
    const passwordInput = document.getElementById(inputId);
    const toggleBtn = passwordInput.nextElementSibling;
    const icon = toggleBtn.querySelector('i');

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AuthManager();
});

// Export for use in other modules
if (typeof window !== 'undefined') {
    window.AuthManager = AuthManager;
    window.logout = logout;
    window.togglePassword = togglePassword;
}