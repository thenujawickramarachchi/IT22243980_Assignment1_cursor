// Frontend configuration: adjust to match your backend port if needed.
const API_BASE_URL = 'http://localhost:5000/api/auth';

const loginTab = document.getElementById('loginTab');
const registerTab = document.getElementById('registerTab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const messageBox = document.getElementById('message');

const loginEmailInput = document.getElementById('loginEmail');
const loginPasswordInput = document.getElementById('loginPassword');
const loginEmailError = document.getElementById('loginEmailError');
const loginPasswordError = document.getElementById('loginPasswordError');

const registerUsernameInput = document.getElementById('registerUsername');
const registerEmailInput = document.getElementById('registerEmail');
const registerPasswordInput = document.getElementById('registerPassword');
const registerUsernameError = document.getElementById('registerUsernameError');
const registerEmailError = document.getElementById('registerEmailError');
const registerPasswordError = document.getElementById('registerPasswordError');

const loginPasswordToggle = document.getElementById('loginPasswordToggle');
const registerPasswordToggle = document.getElementById(
  'registerPasswordToggle'
);

const profileSection = document.getElementById('profileSection');
const profileUsername = document.getElementById('profileUsername');
const profileEmail = document.getElementById('profileEmail');
const profileId = document.getElementById('profileId');
const tokenDisplay = document.getElementById('tokenDisplay');
const logoutBtn = document.getElementById('logoutBtn');

// Helper: simple email format check (mirrors backend)
function isValidEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function clearAllErrors() {
  loginEmailError.textContent = '';
  loginPasswordError.textContent = '';
  registerUsernameError.textContent = '';
  registerEmailError.textContent = '';
  registerPasswordError.textContent = '';
}

function showMessage(type, text) {
  messageBox.classList.remove('hidden', 'success', 'error', 'visible');
  messageBox.textContent = text;
  messageBox.classList.add(type);

  // Trigger fade-in animation
  requestAnimationFrame(() => {
    messageBox.classList.add('visible');
  });
}

function hideMessage() {
  messageBox.classList.remove('visible');
  setTimeout(() => {
    messageBox.classList.add('hidden');
  }, 200);
}

function setLoading(button, isLoading, loadingText) {
  if (isLoading) {
    button.dataset.originalText = button.textContent;
    button.textContent = loadingText;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.originalText || button.textContent;
    button.disabled = false;
  }
}

function switchToLogin() {
  registerForm.classList.remove('active');
  loginForm.classList.add('active');
  registerTab.classList.remove('active');
  loginTab.classList.add('active');
  clearAllErrors();
  hideMessage();
}

function switchToRegister() {
  loginForm.classList.remove('active');
  registerForm.classList.add('active');
  loginTab.classList.remove('active');
  registerTab.classList.add('active');
  clearAllErrors();
  hideMessage();
}

loginTab.addEventListener('click', switchToLogin);
registerTab.addEventListener('click', switchToRegister);

// Simple show/hide password toggles
if (loginPasswordToggle) {
  loginPasswordToggle.addEventListener('change', (e) => {
    loginPasswordInput.type = e.target.checked ? 'text' : 'password';
  });
}

if (registerPasswordToggle) {
  registerPasswordToggle.addEventListener('change', (e) => {
    registerPasswordInput.type = e.target.checked ? 'text' : 'password';
  });
}

// Client-side validation for register form
function validateRegisterForm() {
  let isValid = true;
  clearAllErrors();

  const username = registerUsernameInput.value.trim();
  const email = registerEmailInput.value.trim();
  const password = registerPasswordInput.value.trim();

  if (!username) {
    registerUsernameError.textContent = 'Username is required.';
    isValid = false;
  }

  if (!email) {
    registerEmailError.textContent = 'Email is required.';
    isValid = false;
  } else if (!isValidEmail(email)) {
    registerEmailError.textContent = 'Please enter a valid email.';
    isValid = false;
  }

  if (!password) {
    registerPasswordError.textContent = 'Password is required.';
    isValid = false;
  } else if (password.length < 6) {
    registerPasswordError.textContent =
      'Password must be at least 6 characters.';
    isValid = false;
  }

  return { isValid, username, email, password };
}

// Client-side validation for login form
function validateLoginForm() {
  let isValid = true;
  clearAllErrors();

  const email = loginEmailInput.value.trim();
  const password = loginPasswordInput.value.trim();

  if (!email) {
    loginEmailError.textContent = 'Email is required.';
    isValid = false;
  } else if (!isValidEmail(email)) {
    loginEmailError.textContent = 'Please enter a valid email.';
    isValid = false;
  }

  if (!password) {
    loginPasswordError.textContent = 'Password is required.';
    isValid = false;
  }

  return { isValid, email, password };
}

async function handleRegister(event) {
  event.preventDefault();

  const { isValid, username, email, password } = validateRegisterForm();
  if (!isValid) return;

  setLoading(registerBtn, true, 'Creating account...');

  try {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('error', data.message || 'Registration failed.');
      return;
    }

    showMessage('success', data.message || 'Registered successfully.');

    // After successful registration, switch to login and prefill email.
    // We toggle the tab manually here instead of calling switchToLogin()
    // so that the success message remains visible for the user.
    loginEmailInput.value = email;
    loginPasswordInput.value = '';
    registerForm.classList.remove('active');
    loginForm.classList.add('active');
    registerTab.classList.remove('active');
    loginTab.classList.add('active');
    clearAllErrors();
  } catch (error) {
    console.error('Register error:', error);
    showMessage('error', 'Network error. Please try again.');
  } finally {
    setLoading(registerBtn, false);
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const { isValid, email, password } = validateLoginForm();
  if (!isValid) return;

  setLoading(loginBtn, true, 'Logging in...');

  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      showMessage('error', data.message || 'Login failed.');
      return;
    }

    // Persist token and show profile
    const token = data.token;
    localStorage.setItem('authToken', token);

    showMessage('success', data.message || 'Logged in successfully.');

    await fetchAndDisplayProfile();
  } catch (error) {
    console.error('Login error:', error);
    showMessage('error', 'Network error. Please try again.');
  } finally {
    setLoading(loginBtn, false);
  }
}

async function fetchAndDisplayProfile() {
  const token = localStorage.getItem('authToken');
  if (!token) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      // Token might be invalid/expired; clear state
      localStorage.removeItem('authToken');
      profileSection.classList.add('hidden');
      tokenDisplay.value = '';
      showMessage('error', data.message || 'Session expired. Please log in.');
      return;
    }

    // Update UI with profile data
    profileUsername.textContent = data.profile.username;
    profileEmail.textContent = data.profile.email;
    profileId.textContent = data.profile.id;
    tokenDisplay.value = token;
    profileSection.classList.remove('hidden');
  } catch (error) {
    console.error('Profile fetch error:', error);
    showMessage('error', 'Failed to fetch profile. Please try again.');
  }
}

function handleLogout() {
  localStorage.removeItem('authToken');
  profileSection.classList.add('hidden');
  tokenDisplay.value = '';
  loginPasswordInput.value = '';
  registerPasswordInput.value = '';
  showMessage('success', 'You have been logged out.');
}

loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegister);
logoutBtn.addEventListener('click', handleLogout);

// On initial load, if a token exists, attempt to fetch profile automatically
window.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('authToken');
  if (token) {
    fetchAndDisplayProfile();
  }
});

