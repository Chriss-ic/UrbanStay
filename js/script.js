// js/script.js - Updated with Ksh Pricing
const API_BASE = 'http://localhost:8000/backend';
let currentUser = null;
let uploadedImages = [];

// Main initialization
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function setHeroBackground() {
    const hero = document.querySelector('.hero');
    if (hero) {
        console.log('Setting hero background via JavaScript');
        hero.style.backgroundImage = 
            "linear-gradient(135deg, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.5)), url('images/resident7.jpg')";
        hero.style.backgroundSize = "cover";
        hero.style.backgroundPosition = "center";
    }
}

function initializeApp() {
    setHeroBackground();
    loadListings();
    setupEventListeners();
    setupAmenities();
    checkAuthStatus();
}

function setupEventListeners() {
    // Search functionality
    const searchBtn = document.getElementById('search-btn');
    const searchInput = document.getElementById('search-input');
    const applyFilters = document.getElementById('apply-filters');
    const listingForm = document.getElementById('listing-form');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const imageUpload = document.getElementById('image-upload');

    if (searchBtn) searchBtn.addEventListener('click', performSearch);
    if (searchInput) searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') performSearch();
    });
    if (applyFilters) applyFilters.addEventListener('click', loadListings);
    if (listingForm) listingForm.addEventListener('submit', handleFormSubmit);
    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (imageUpload) imageUpload.addEventListener('change', handleImageUpload);

    // Close modals when clicking outside
    window.addEventListener('click', function(event) {
        const modals = document.getElementsByClassName('modal');
        for (let modal of modals) {
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });
}

function setupAmenities() {
    const amenities = [
        'WiFi', 'Furnished', 'Laundry', 'Parking', 'Kitchen', 
        'AC', 'Heating', 'Security', 'Gym', 'Pool', 'Balcony'
    ];
    
    const container = document.getElementById('amenities-container');
    if (container) {
        container.innerHTML = amenities.map(amenity => `
            <label class="amenity-item">
                <input type="checkbox" name="amenities" value="${amenity}">
                ${amenity}
            </label>
        `).join('');
    }
}

function checkAuthStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        try {
            currentUser = JSON.parse(savedUser);
            updateUserInterface();
        } catch (e) {
            console.error('Error parsing saved user:', e);
            localStorage.removeItem('currentUser');
        }
    }
}

// Authentication functions
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'login',
                email: email,
                password: password
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            currentUser = result.user;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
            updateUserInterface();
            closeModal('loginModal');
            e.target.reset();
            showNotification('Login successful!', 'success');
            loadListings();
        } else {
            showNotification(result.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        action: 'register',
        name: document.getElementById('register-name').value,
        email: document.getElementById('register-email').value,
        phone: document.getElementById('register-phone').value,
        user_type: document.getElementById('register-user-type').value,
        password: document.getElementById('register-password').value
    };
    
    if (!formData.name || !formData.email || !formData.password) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/auth.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Registration successful! Please login.', 'success');
            closeModal('registerModal');
            e.target.reset();
            showLoginModal();
        } else {
            showNotification(result.error || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed. Please try again.', 'error');
    }
}

function updateUserInterface() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (currentUser && authButtons && userMenu && userName) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        userName.textContent = currentUser.name;
    } else if (authButtons) {
        authButtons.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    localStorage.removeItem('favorites');
    updateUserInterface();
    showNotification('Logged out successfully', 'success');
    loadListings();
}

// Modal functions
function showLoginModal() {
    closeAllModals();
    const modal = document.getElementById('loginModal');
    if (modal) {
        modal.style.display = 'block';
        modal.scrollTop = 0;
    }
}

function showRegisterModal() {
    closeAllModals();
    const modal = document.getElementById('registerModal');
    if (modal) {
        modal.style.display = 'block';
        modal.scrollTop = 0;
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

function closeAllModals() {
    const modals = document.getElementsByClassName('modal');
    for (let modal of modals) {
        modal.style.display = 'none';
    }
}

function showRoommateRequestModal() {
    if (!currentUser) {
        showNotification('Please login to post roommate requests', 'error');
        showLoginModal();
        return;
    }
    showNotification('Roommate request feature coming soon!', 'info');
}

// Listing functions
async function loadListings() {
    try {
        const filters = getCurrentFilters();
        const queryString = new URLSearchParams(filters).toString();
        const response = await fetch(`${API_BASE}/listings.php?${queryString}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success && Array.isArray(data.listings)) {
            displayListings(data.listings);
        } else {
            throw new Error(data.error || 'Invalid data format');
        }
        
    } catch (error) {
        console.error('Error loading listings:', error);
        showNotification('Error loading listings. Please try again.', 'error');
        
        const container = document.getElementById('listings-container');
        if (container) {
            container.innerHTML = `
                <div class="error-message">
                    <p>Failed to load listings. Please check your connection.</p>
                    <button onclick="loadListings()" class="btn-primary">Retry</button>
                </div>
            `;
        }
    }
}

function getCurrentFilters() {
    const filters = {};
    
    const typeFilter = document.getElementById('type-filter');
    const priceFilter = document.getElementById('price-filter');
    const dateFilter = document.getElementById('date-filter');
    const searchInput = document.getElementById('search-input');
    
    if (typeFilter && typeFilter.value) filters.type = typeFilter.value;
    if (priceFilter && priceFilter.value) filters.max_price = priceFilter.value;
    if (dateFilter && dateFilter.value) filters.available_from = dateFilter.value;
    if (searchInput && searchInput.value) filters.search = searchInput.value;
    
    return filters;
}

function displayListings(listings) {
    const container = document.getElementById('listings-container');
    if (!container) return;
    
    if (!listings || listings.length === 0) {
        container.innerHTML = '<p class="no-results">No listings found matching your criteria.</p>';
        return;
    }
    
    container.innerHTML = listings.map(listing => `
        <div class="listing-card">
            ${currentUser ? `
                <button class="favorite-btn ${isFavorite(listing.id) ? 'active' : ''}" 
                        onclick="toggleFavorite(${listing.id})" title="${isFavorite(listing.id) ? 'Remove from favorites' : 'Add to favorites'}">
                    ${isFavorite(listing.id) ? '♥' : '♡'}
                </button>
            ` : ''}
            
            ${listing.images && listing.images.length > 0 ? `
                <div class="listing-images">
                    <img src="${listing.images[0]}" alt="${escapeHtml(listing.title)}" class="main-image" 
                         onerror="this.src='https://via.placeholder.com/400x200/2c5aa0/ffffff?text=No+Image'">
                </div>
            ` : `
                <div class="listing-images">
                    <img src="https://via.placeholder.com/400x200/2c5aa0/ffffff?text=No+Image" 
                         alt="No image available" class="main-image">
                </div>
            `}
            
            <h4>${escapeHtml(listing.title)}</h4>
            <div class="listing-price">${formatPrice(listing.price)}</div>
            <div class="listing-type">${formatType(listing.type)}</div>
            <p>${escapeHtml(listing.description.substring(0, 120))}${listing.description.length > 120 ? '...' : ''}</p>
            <p><strong>Address:</strong> ${escapeHtml(listing.address)}</p>
            <p><strong>Available from:</strong> ${new Date(listing.available_from).toLocaleDateString()}</p>
            
            ${listing.amenities && listing.amenities.length > 0 ? `
                <p><strong>Amenities:</strong> ${listing.amenities.join(', ')}</p>
            ` : ''}
            
            ${listing.landlord_name ? `<p><strong>Posted by:</strong> ${escapeHtml(listing.landlord_name)}</p>` : ''}
            
            <div class="listing-contact">
                <p><strong>Contact:</strong> ${escapeHtml(listing.contact_email)}</p>
                ${listing.contact_phone ? `<p><strong>Phone:</strong> ${escapeHtml(listing.contact_phone)}</p>` : ''}
            </div>
        </div>
    `).join('');
}

// Format price in Ksh with proper formatting
function formatPrice(price) {
    const amount = parseFloat(price);
    if (isNaN(amount)) return 'Ksh 0';
    
    // Format with commas for thousands
    return amount.toLocaleString('en-KE');
}

async function handleFormSubmit(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showNotification('Please login to post a listing', 'error');
        showLoginModal();
        return;
    }
    
    const formData = new FormData(e.target);
    const amenities = Array.from(document.querySelectorAll('input[name="amenities"]:checked'))
        .map(checkbox => checkbox.value);
    
    const listingData = {
        title: formData.get('title'),
        description: formData.get('description'),
        price: parseFloat(formData.get('price')),
        type: formData.get('type'),
        address: formData.get('address'),
        available_from: formData.get('available_from'),
        contact_email: formData.get('contact_email'),
        contact_phone: formData.get('contact_phone'),
        amenities: amenities,
        images: uploadedImages.slice(0, 5),
        user_id: currentUser.id
    };
    
    // Validation
    if (!listingData.title || !listingData.description || !listingData.price || !listingData.address || !listingData.available_from || !listingData.contact_email) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (listingData.price <= 0) {
        showNotification('Please enter a valid price', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/listings.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(listingData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('Listing posted successfully!', 'success');
            e.target.reset();
            uploadedImages = [];
            updateImagePreview();
            loadListings();
        } else {
            showNotification(result.error || 'Error posting listing', 'error');
        }
    } catch (error) {
        console.error('Error posting listing:', error);
        showNotification('Error posting listing. Please try again.', 'error');
    }
}

// Image handling
function handleImageUpload(e) {
    const files = e.target.files;
    const maxImages = 5;
    
    if (uploadedImages.length + files.length > maxImages) {
        showNotification(`Maximum ${maxImages} images allowed`, 'error');
        return;
    }
    
    for (let file of files) {
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(e) {
                uploadedImages.push(e.target.result);
                updateImagePreview();
            };
            reader.readAsDataURL(file);
        }
    }
    
    e.target.value = '';
}

function updateImagePreview() {
    const preview = document.getElementById('image-preview');
    if (!preview) return;
    
    preview.innerHTML = uploadedImages.map((img, index) => `
        <div class="preview-image">
            <img src="${img}" alt="Preview ${index + 1}">
            <button type="button" class="remove-image" onclick="removeImage(${index})" title="Remove image">×</button>
        </div>
    `).join('');
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    updateImagePreview();
}

// Favorites functionality
function toggleFavorite(listingId) {
    if (!currentUser) {
        showNotification('Please login to save favorites', 'error');
        showLoginModal();
        return;
    }
    
    const favorites = JSON.parse(localStorage.getItem('favorites') || '{}');
    if (favorites[listingId]) {
        delete favorites[listingId];
        showNotification('Removed from favorites', 'success');
    } else {
        favorites[listingId] = true;
        showNotification('Added to favorites', 'success');
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    loadListings();
}

function isFavorite(listingId) {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '{}');
    return !!favorites[listingId];
}

// Search functionality
function performSearch() {
    loadListings();
}

// Utility functions
function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function formatType(type) {
    const typeMap = {
        'apartment': 'Apartment',
        'shared_house': 'Shared House',
        'single_room': 'Single Room',
        'studio': 'Studio',
        '1_bedroom': '1 Bedroom',
        '2_bedroom': '2 Bedroom',
        'bedsitter': 'Bedsitter'
    };
    return typeMap[type] || type;
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'error' ? '#dc3545' : type === 'success' ? '#28a745' : '#17a2b8'};
        color: white;
        border-radius: 5px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        max-width: 400px;
        word-wrap: break-word;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 4 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 4000);
}

// Add CSS for notification animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);