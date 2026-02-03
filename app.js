
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    updateProfile
} from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

// ✅ YOUR Firebase Config (Working)
const firebaseConfig = {
    apiKey: "AIzaSyD4Ryh2rkUAnLswNBPoITWuIZBe6twbFBk",
    authDomain: "login-page-1fdfd.firebaseapp.com",
    projectId: "login-page-1fdfd",
    storageBucket: "login-page-1fdfd.firebasestorage.app",
    messagingSenderId: "712102854015",
    appId: "1:712102854015:web:67e2f9dd33c82fcb1cae4a",
    measurementId: "G-B22J8MKVC4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

console.log("✅ Firebase Initialized Successfully!");


// VALIDATION FUNCTIONS


const validators = {
    required: (value, fieldName) => {
        if (!value || value.trim() === '') {
            return `${fieldName} is required`;
        }
        return '';
    },

    email: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return 'Please enter a valid email address';
        }
        return '';
    },

    minLength: (value, min) => {
        if (value.length < min) {
            return `Must be at least ${min} characters`;
        }
        return '';
    },

    password: (value) => {
        if (value.length < 6) {
            return 'Password must be at least 6 characters';
        }
        if (!/[A-Z]/.test(value)) {
            return 'Password must contain at least one uppercase letter';
        }
        if (!/[0-9]/.test(value)) {
            return 'Password must contain at least one number';
        }
        return '';
    },

    matchPassword: (password, confirmPassword) => {
        if (password !== confirmPassword) {
            return 'Passwords do not match';
        }
        return '';
    }
};

// Show/Hide Error Messages
function showError(fieldId, message) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = message;
        inputElement.classList.add('error');
        inputElement.classList.remove('success');
    }
}

function clearError(fieldId) {
    const errorElement = document.getElementById(`${fieldId}Error`);
    const inputElement = document.getElementById(fieldId);
    
    if (errorElement && inputElement) {
        errorElement.textContent = '';
        inputElement.classList.remove('error');
        inputElement.classList.add('success');
    }
}

function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    const inputElements = document.querySelectorAll('input');
    
    errorElements.forEach(el => el.textContent = '');
    inputElements.forEach(el => {
        el.classList.remove('error');
        el.classList.remove('success');
    });
}



const signupForm = document.getElementById('signupForm');
if (signupForm) {
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');

   
    nameInput?.addEventListener('blur', () => {
        const error = validators.required(nameInput.value, 'Name') || 
                     validators.minLength(nameInput.value, 3);
        if (error) {
            showError('name', error);
        } else {
            clearError('name');
        }
    });

    emailInput?.addEventListener('blur', () => {
        const error = validators.required(emailInput.value, 'Email') || 
                     validators.email(emailInput.value);
        if (error) {
            showError('email', error);
        } else {
            clearError('email');
        }
    });

    passwordInput?.addEventListener('blur', () => {
        const error = validators.required(passwordInput.value, 'Password') || 
                     validators.password(passwordInput.value);
        if (error) {
            showError('password', error);
        } else {
            clearError('password');
        }
    });

    confirmPasswordInput?.addEventListener('blur', () => {
        const error = validators.required(confirmPasswordInput.value, 'Confirm Password') || 
                     validators.matchPassword(passwordInput.value, confirmPasswordInput.value);
        if (error) {
            showError('confirmPassword', error);
        } else {
            clearError('confirmPassword');
        }
    });

    // Clear errors on input
    [nameInput, emailInput, passwordInput, confirmPasswordInput].forEach(input => {
        input?.addEventListener('input', () => {
            const fieldId = input.id;
            const errorElement = document.getElementById(`${fieldId}Error`);
            if (errorElement && errorElement.textContent) {
                clearError(fieldId);
            }
        });
    });

    // Form submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        // Validate all fields
        let isValid = true;

        const nameError = validators.required(name, 'Name') || validators.minLength(name, 3);
        if (nameError) {
            showError('name', nameError);
            isValid = false;
        }

        const emailError = validators.required(email, 'Email') || validators.email(email);
        if (emailError) {
            showError('email', emailError);
            isValid = false;
        }

        const passwordError = validators.required(password, 'Password') || validators.password(password);
        if (passwordError) {
            showError('password', passwordError);
            isValid = false;
        }

        const confirmPasswordError = validators.required(confirmPassword, 'Confirm Password') || 
                                     validators.matchPassword(password, confirmPassword);
        if (confirmPasswordError) {
            showError('confirmPassword', confirmPasswordError);
            isValid = false;
        }

        if (!isValid) {
            console.log('❌ Validation failed');
            return;
        }

        // Show loading
        const loading = document.getElementById('loading');
        const submitBtn = document.getElementById('signupBtn');
        loading.style.display = 'flex';
        submitBtn.disabled = true;

        try {
            console.log('📝 Creating user account...');
            
            // Create user in Firebase
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log('✅ User created:', userCredential.user.uid);
            
            // Update user profile with name
            await updateProfile(userCredential.user, {
                displayName: name
            });
            console.log('✅ Profile updated with name');

            alert('✅ Account created successfully!');
            window.location.href = 'dashboard.html';
        } catch (error) {
            console.error('❌ Signup error:', error.code, error.message);
            
            let errorMessage = 'An error occurred';
            
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'This email is already registered';
                showError('email', errorMessage);
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'Password is too weak';
                showError('password', errorMessage);
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'Invalid email address';
                showError('email', errorMessage);
            } else {
                alert('❌ ' + errorMessage + ': ' + error.message);
            }
        } finally {
            loading.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
}

=

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    const loginEmailInput = document.getElementById('loginEmail');
    const loginPasswordInput = document.getElementById('loginPassword');

    // Real-time validation
    loginEmailInput?.addEventListener('blur', () => {
        const error = validators.required(loginEmailInput.value, 'Email') || 
                     validators.email(loginEmailInput.value);
        if (error) {
            showError('loginEmail', error);
        } else {
            clearError('loginEmail');
        }
    });

    loginPasswordInput?.addEventListener('blur', () => {
        const error = validators.required(loginPasswordInput.value, 'Password');
        if (error) {
            showError('loginPassword', error);
        } else {
            clearError('loginPassword');
        }
    });

    // Clear errors on input
    [loginEmailInput, loginPasswordInput].forEach(input => {
        input?.addEventListener('input', () => {
            const fieldId = input.id;
            const errorElement = document.getElementById(`${fieldId}Error`);
            if (errorElement && errorElement.textContent) {
                clearError(fieldId);
            }
        });
    });

    // Form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = loginEmailInput.value.trim();
        const password = loginPasswordInput.value;

        // Validate fields
        let isValid = true;

        const emailError = validators.required(email, 'Email') || validators.email(email);
        if (emailError) {
            showError('loginEmail', emailError);
            isValid = false;
        }

        const passwordError = validators.required(password, 'Password');
        if (passwordError) {
            showError('loginPassword', passwordError);
            isValid = false;
        }

        if (!isValid) {
            console.log('❌ Validation failed');
            return;
        }

        // Show loading
        const loading = document.getElementById('loginLoading');
        const submitBtn = document.getElementById('loginBtn');
        loading.style.display = 'flex';
        submitBtn.disabled = true;

        try {
            console.log('🔐 Logging in...');
            
            await signInWithEmailAndPassword(auth, email, password);
            console.log('✅ Login successful');
            
            window.location.href = 'dashboard.html';
        } catch (error) {
            console.error('❌ Login error:', error.code, error.message);
            
            let errorMessage = 'Login failed';
            
            if (error.code === 'auth/user-not-found') {
                errorMessage = 'No account found with this email';
                showError('loginEmail', errorMessage);
            } else if (error.code === 'auth/wrong-password') {
                errorMessage = 'Incorrect password';
                showError('loginPassword', errorMessage);
            } else if (error.code === 'auth/invalid-credential') {
                errorMessage = 'Invalid email or password';
                showError('loginEmail', errorMessage);
                showError('loginPassword', ' ');
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Too many failed attempts. Please try again later.';
                alert('❌ ' + errorMessage);
            } else {
                alert('❌ ' + errorMessage + ': ' + error.message);
            }
        } finally {
            loading.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
}



// Check auth state on dashboard
if (window.location.pathname.includes('dashboard.html')) {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            console.log('✅ User logged in:', user.uid);
            document.getElementById('userName').textContent = user.displayName || 'User';
            document.getElementById('userEmail').textContent = user.email;
            document.getElementById('userId').textContent = user.uid;
        } else {
            console.log('❌ No user logged in, redirecting...');
            window.location.href = 'login.html';
        }
    });

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', async () => {
        try {
            console.log('🚪 Logging out...');
            await signOut(auth);
            console.log('✅ Logout successful');
            window.location.href = 'index.html';
        } catch (error) {
            console.error('❌ Logout error:', error);
            alert('Logout failed: ' + error.message);
        }
    });
}

// Redirect logged-in users away from login/signup pages
if (window.location.pathname.includes('login.html') || 
    window.location.pathname.includes('signup.html') ||
    window.location.pathname.includes('index.html')) {
    onAuthStateChanged(auth, (user) => {
        if (user && !window.location.pathname.includes('index.html')) {
            console.log('✅ User already logged in, redirecting to dashboard');
            window.location.href = 'dashboard.html';
        }
    });
}