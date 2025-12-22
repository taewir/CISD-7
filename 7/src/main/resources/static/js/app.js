// Global state
let currentUser = null;
let currentRole = null;
let authHeader = null;

// API Base URL
const API_BASE_URL = '/api/cars';
const AUTH_BASE_URL = '/api/auth';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    checkExistingAuth();
    setupEventListeners();
});

// Navigation
function showPage(pageName) {
    const pages = ['login-page', 'register-page', 'home-page', 'list-page', 'form-page'];
    pages.forEach(page => {
        const el = document.getElementById(page);
        if (el) el.style.display = 'none';
    });

    const targetPage = document.getElementById(pageName);
    if (targetPage) {
        targetPage.style.display = (pageName === 'login-page' || pageName === 'register-page' || pageName === 'home-page') ? 'flex' : 'block';
    }
}

// Check if user is already authenticated
function checkExistingAuth() {
    const savedAuth = localStorage.getItem('authHeader');
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('currentRole');

    if (savedAuth && savedUser && savedRole) {
        authHeader = savedAuth;
        currentUser = savedUser;
        currentRole = savedRole;
        showHomePage();
    } else {
        showPage('login-page');
    }
}

// Setup event listeners
function setupEventListeners() {
    // Login
    document.getElementById('login-form').addEventListener('submit', handleLogin);

    // Register
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('show-register-link').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('register-page');
    });
    document.getElementById('back-to-login-link').addEventListener('click', (e) => {
        e.preventDefault();
        showPage('login-page');
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Navigation
    document.getElementById('view-cars-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showListPage();
    });

    document.getElementById('add-car-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showAddForm();
    });

    document.getElementById('back-home-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showHomePage();
    });

    document.getElementById('show-add-form-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showAddForm();
    });

    document.getElementById('cancel-form-btn').addEventListener('click', (e) => {
        e.preventDefault();
        showListPage();
    });

    // Search
    document.getElementById('search-form').addEventListener('submit', (e) => {
        e.preventDefault();
        handleSearch();
    });

    document.getElementById('clear-search-btn').addEventListener('click', () => {
        document.getElementById('search-brand').value = '';
        loadCars();
    });

    // Car form
    document.getElementById('car-form').addEventListener('submit', handleCarFormSubmit);
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Create Basic Auth header
    authHeader = 'Basic ' + btoa(username + ':' + password);

    try {
        // Try to fetch cars to verify credentials
        const response = await fetch(API_BASE_URL, {
            headers: {
                'Authorization': authHeader
            }
        });

        if (response.ok) {
            currentUser = username;
            currentRole = username.toLowerCase().includes('admin') ? 'ADMIN' : 'USER';

            // Save to localStorage
            localStorage.setItem('authHeader', authHeader);
            localStorage.setItem('currentUser', currentUser);
            localStorage.setItem('currentRole', currentRole);

            showMessage('Login successful!', 'success');
            showHomePage();
        } else {
            showLoginError('Invalid username or password.');
        }
    } catch (error) {
        showLoginError('Error connecting to server!');
        console.error('Login error:', error);
    }
}

// Handle register
async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('register-username').value;
    const password = document.getElementById('register-password').value;

    try {
        const response = await fetch(`${AUTH_BASE_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            showMessage('Registration successful! Please login.', 'success');
            showPage('login-page');
            document.getElementById('register-form').reset();
        } else {
            const error = await response.json();
            showRegisterError(error.error || 'Registration failed');
        }
    } catch (error) {
        showRegisterError('Error connecting to server!');
        console.error('Register error:', error);
    }
}

// Handle logout
function handleLogout() {
    authHeader = null;
    currentUser = null;
    currentRole = null;

    localStorage.removeItem('authHeader');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentRole');

    document.getElementById('username').value = '';
    document.getElementById('password').value = '';

    showMessage('Logged out successfully', 'success');
    showPage('login-page');
}

// Show login error
function showLoginError(message) {
    const errorDiv = document.getElementById('login-error');
    errorDiv.textContent = message;
    errorDiv.className = 'message message-error';
    errorDiv.style.display = 'block';
}

// Show register error
function showRegisterError(message) {
    const errorDiv = document.getElementById('register-error');
    errorDiv.textContent = message;
    errorDiv.className = 'message message-error';
    errorDiv.style.display = 'block';
}

// Show home page
function showHomePage() {
    showPage('home-page');

    const greeting = document.getElementById('user-greeting');
    greeting.textContent = `Hello, ${currentUser}!`;

    // Show/hide admin features
    if (currentRole === 'ADMIN') {
        document.getElementById('add-car-btn').style.display = 'block';
    } else {
        document.getElementById('add-car-btn').style.display = 'none';
    }
}

// Show list page
function showListPage() {
    showPage('list-page');

    document.getElementById('username-display').textContent = `User: ${currentUser}`;

    // Show/hide admin features
    if (currentRole === 'ADMIN') {
        document.getElementById('show-add-form-btn').style.display = 'inline-block';
    } else {
        document.getElementById('show-add-form-btn').style.display = 'none';
    }

    loadCars();
}

// Show add form
function showAddForm() {
    showPage('form-page');
    document.getElementById('form-title').textContent = 'Add New Car';
    document.getElementById('car-form').reset();
    document.getElementById('car-id').value = '';
    clearFormErrors();
}

// Show edit form
function showEditForm(car) {
    showPage('form-page');
    document.getElementById('form-title').textContent = 'Edit Car';
    document.getElementById('car-id').value = car.id;
    document.getElementById('brand').value = car.brand;
    document.getElementById('model').value = car.model;
    document.getElementById('color').value = car.color;
    document.getElementById('year').value = car.year;
    document.getElementById('price').value = car.price;
    clearFormErrors();
}

// Load all cars
async function loadCars() {
    const container = document.getElementById('cars-table-container');
    container.innerHTML = '<p class="loading">Loading cars...</p>';

    try {
        const response = await fetch(API_BASE_URL, {
            headers: {
                'Authorization': authHeader
            }
        });

        if (response.ok) {
            const cars = await response.json();
            displayCars(cars);
        } else if (response.status === 401) {
            showMessage('Session expired. Please login again.', 'error');
            handleLogout();
        } else {
            showMessage('Error loading cars', 'error');
        }
    } catch (error) {
        container.innerHTML = '<p class="no-data">Error loading cars</p>';
        console.error('Error loading cars:', error);
    }
}

// Display cars
function displayCars(cars) {
    const container = document.getElementById('cars-table-container');

    if (cars.length === 0) {
        container.innerHTML = '<div class="no-data">No cars found.</div>';
        return;
    }

    let html = '<table><thead><tr>';
    html += '<th>ID</th>';
    html += '<th>Brand</th>';
    html += '<th>Model</th>';
    html += '<th>Color</th>';
    html += '<th>Year</th>';
    html += '<th>Price</th>';
    html += '<th>Actions</th>';
    html += '</tr></thead><tbody>';

    cars.forEach(car => {
        html += '<tr>';
        html += `<td>${car.id}</td>`;
        html += `<td>${car.brand}</td>`;
        html += `<td>${car.model}</td>`;
        html += `<td>${car.color}</td>`;
        html += `<td>${car.year}</td>`;
        html += `<td>$${car.price.toFixed(2)}</td>`;
        html += '<td class="actions">';

        if (currentRole === 'ADMIN') {
            html += `<a href="#" class="edit" onclick="event.preventDefault(); editCar(${car.id})">Edit</a>`;
            html += `<a href="#" class="delete" onclick="event.preventDefault(); deleteCar(${car.id})">Delete</a>`;
        }

        html += '</td>';
        html += '</tr>';
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Handle search
async function handleSearch() {
    const brand = document.getElementById('search-brand').value.trim();

    if (!brand) {
        loadCars();
        return;
    }

    const container = document.getElementById('cars-table-container');
    container.innerHTML = '<p class="loading">Searching...</p>';

    try {
        const response = await fetch(`${API_BASE_URL}/search?brand=${encodeURIComponent(brand)}`, {
            headers: {
                'Authorization': authHeader
            }
        });

        if (response.ok) {
            const cars = await response.json();
            displayCars(cars);
        } else {
            showMessage('Error searching cars', 'error');
        }
    } catch (error) {
        container.innerHTML = '<p class="no-data">Error searching cars</p>';
        console.error('Error searching cars:', error);
    }
}

// Handle car form submit
async function handleCarFormSubmit(e) {
    e.preventDefault();

    clearFormErrors();

    const carId = document.getElementById('car-id').value;
    const carData = {
        brand: document.getElementById('brand').value,
        model: document.getElementById('model').value,
        color: document.getElementById('color').value,
        year: parseInt(document.getElementById('year').value),
        price: parseFloat(document.getElementById('price').value)
    };

    try {
        let response;

        if (carId) {
            // Update existing car
            response = await fetch(`${API_BASE_URL}/${carId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                },
                body: JSON.stringify(carData)
            });
        } else {
            // Create new car
            response = await fetch(API_BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': authHeader
                },
                body: JSON.stringify(carData)
            });
        }

        if (response.ok) {
            showMessage(carId ? 'Car updated successfully!' : 'Car added successfully!', 'success');
            showListPage();
        } else {
            const error = await response.json();
            if (error.validationErrors) {
                displayFormErrors(error.validationErrors);
            } else {
                showMessage(`Error: ${error.message || 'Failed to save car'}`, 'error');
            }
        }
    } catch (error) {
        showMessage('Error saving car', 'error');
        console.error('Error saving car:', error);
    }
}

// Edit car (called from table)
async function editCar(carId) {
    try {
        const response = await fetch(`${API_BASE_URL}/${carId}`, {
            headers: {
                'Authorization': authHeader
            }
        });

        if (response.ok) {
            const car = await response.json();
            showEditForm(car);
        } else {
            showMessage('Error loading car', 'error');
        }
    } catch (error) {
        showMessage('Error loading car', 'error');
        console.error('Error loading car:', error);
    }
}

// Delete car (called from table)
async function deleteCar(carId) {
    if (!confirm('Delete this car?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/${carId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': authHeader
            }
        });

        if (response.ok || response.status === 204) {
            showMessage('Car deleted successfully!', 'success');
            loadCars();
        } else {
            showMessage('Error deleting car', 'error');
        }
    } catch (error) {
        showMessage('Error deleting car', 'error');
        console.error('Error deleting car:', error);
    }
}

// Display form errors
function displayFormErrors(errors) {
    for (const [field, message] of Object.entries(errors)) {
        const errorDiv = document.getElementById(`error-${field}`);
        if (errorDiv) {
            errorDiv.textContent = message;
        }
    }
}

// Clear form errors
function clearFormErrors() {
    document.querySelectorAll('.error').forEach(el => el.textContent = '');
}

// Show message
function showMessage(text, type = 'info') {
    const container = document.getElementById('message-container');
    const message = document.createElement('div');
    message.className = `message message-${type}`;
    message.textContent = text;

    container.appendChild(message);

    // Auto remove after 3 seconds
    setTimeout(() => {
        message.remove();
    }, 3000);
}