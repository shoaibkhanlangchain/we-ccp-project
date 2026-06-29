// ==========================================
// EcoDrive - Client Side Logic (JS)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initCalculator();
    initCatalogFilter();
    initBookingForm();
    initAdminDashboard();
});

// ==========================================
// 1. Navigation Active State
// ==========================================
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-links a');
    const currentPath = window.location.pathname;
    
    navLinks.forEach(link => {
        // Remove active class
        link.classList.remove('active');
        // Add active class if pathname matches link href
        if (currentPath.endsWith(link.getAttribute('href'))) {
            link.classList.add('active');
        }
    });
}

// ==========================================
// 2. Global Toast Notification System
// ==========================================
function showToast(message, isError = false) {
    // Remove existing toast if present
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'error' : ''}`;
    toast.innerHTML = `
        <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            ${isError 
                ? '<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>' 
                : '<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>'}
        </svg>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// ==========================================
// 3. Environmental Impact Calculator
// ==========================================
function initCalculator() {
    const distanceRange = document.getElementById('distance-range');
    const carType = document.getElementById('car-type');
    const distanceVal = document.getElementById('distance-val');
    const co2SavingEl = document.getElementById('co2-saving');

    if (!distanceRange || !carType) return;

    const calculateSavings = () => {
        const distance = parseInt(distanceRange.value, 10);
        const co2PerKm = parseFloat(carType.value);
        
        // Update display text
        distanceVal.textContent = distance;
        
        // Calculation: (Daily Distance * CO2 factor * 220 commute days/year) / 1000 to convert grams to Metric Tons
        const yearlySavings = (distance * co2PerKm * 220) / 1000;
        
        // Render result formatted to 1 decimal place
        co2SavingEl.textContent = yearlySavings.toFixed(1);
    };

    distanceRange.addEventListener('input', calculateSavings);
    carType.addEventListener('change', calculateSavings);
    
    // Run on load
    calculateSavings();
}

// ==========================================
// 4. Catalog Filtering & Booking Navigation
// ==========================================
function initCatalogFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.ev-card');

    if (filterBtns.length === 0 || cards.length === 0) return;

    const filterCatalog = (category) => {
        cards.forEach(card => {
            if (category === 'all' || card.getAttribute('data-category') === category) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    };

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active classes
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const category = e.target.getAttribute('data-filter');
            filterCatalog(category);
        });
    });

    // Check if category is passed via URL query parameter (e.g. services.html?filter=rental)
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');
    if (filterParam) {
        const matchedBtn = document.querySelector(`.filter-btn[data-filter="${filterParam}"]`);
        if (matchedBtn) {
            matchedBtn.click();
        }
    }
}

// Helper function called by Catalog Cards to book item
function bookItem(type, model, price) {
    window.location.href = `contact.html?type=${encodeURIComponent(type)}&model=${encodeURIComponent(model)}&price=${price}`;
}

// ==========================================
// 5. Booking Page Form & Price Calculator
// ==========================================
const VEHICLE_PRICES = {
    "Tesla Model S Plaid": 150,
    "Tesla Model Y Long Range": 110,
    "Nissan Leaf eV+": 65
};

const SERVICE_PRICES = {
    "EV Battery Deep Diagnostics": 180,
    "Drive Motor Calibration": 140,
    "VIP Supercharger Slot": 30
};

function initBookingForm() {
    const bookingForm = document.getElementById('booking-form');
    if (!bookingForm) return;

    const bookingTypeSelect = document.getElementById('bookingType');
    const evModelSelect = document.getElementById('evModel');
    const daysOrSlotsInput = document.getElementById('daysOrSlots');
    const durationLabel = document.getElementById('duration-label');
    const calcDetails = document.getElementById('summary-calc-details');
    const totalDisplay = document.getElementById('summary-total-price');
    const bookingDateInput = document.getElementById('bookingDate');

    // Populate today's date + 1 as minimum date
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    bookingDateInput.min = tomorrow.toISOString().split('T')[0];

    // Helper to populate options based on Type
    const populateDropdown = (type) => {
        evModelSelect.innerHTML = '';
        const dataMap = type === 'Rental' ? VEHICLE_PRICES : SERVICE_PRICES;
        
        Object.keys(dataMap).forEach(key => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = `${key} ($${dataMap[key]}/${type === 'Rental' ? 'day' : 'slot'})`;
            evModelSelect.appendChild(option);
        });
    };

    // Helper to compute and update live summary pricing
    const updatePricing = () => {
        const type = bookingTypeSelect.value;
        const selectedModel = evModelSelect.value;
        const qty = parseInt(daysOrSlotsInput.value, 10) || 1;
        
        const dataMap = type === 'Rental' ? VEHICLE_PRICES : SERVICE_PRICES;
        const basePrice = dataMap[selectedModel] || 0;
        const total = basePrice * qty;

        const unitText = type === 'Rental' 
            ? (qty === 1 ? 'Day' : 'Days') 
            : (qty === 1 ? 'Slot' : 'Slots');

        calcDetails.textContent = `$${basePrice} x ${qty} ${unitText}`;
        totalDisplay.textContent = `$${total.toFixed(2)}`;
    };

    // Change event handlers
    bookingTypeSelect.addEventListener('change', () => {
        const type = bookingTypeSelect.value;
        populateDropdown(type);
        
        // Update label text
        durationLabel.textContent = type === 'Rental' 
            ? 'Rental Duration (Days)' 
            : 'Number of Slots / Hours';
            
        updatePricing();
    });

    evModelSelect.addEventListener('change', updatePricing);
    daysOrSlotsInput.addEventListener('input', updatePricing);

    // Initial load: parse query string params from Catalog redirection
    const urlParams = new URLSearchParams(window.location.search);
    const typeParam = urlParams.get('type') || 'Rental';
    const modelParam = urlParams.get('model');
    
    bookingTypeSelect.value = typeParam;
    populateDropdown(typeParam);

    if (modelParam && evModelSelect.querySelector(`option[value="${modelParam}"]`)) {
        evModelSelect.value = modelParam;
    }
    
    updatePricing();

    // Form validation and API Post
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const date = bookingDateInput.value;
        const qty = parseInt(daysOrSlotsInput.value, 10);
        const type = bookingTypeSelect.value;
        const model = evModelSelect.value;

        // Validation
        if (!name) {
            showToast('Please enter your full name.', true);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            showToast('Please enter a valid email address.', true);
            return;
        }

        if (!phone) {
            showToast('Please enter your contact phone number.', true);
            return;
        }

        if (!date) {
            showToast('Please select a booking start date.', true);
            return;
        }

        if (isNaN(qty) || qty < 1) {
            showToast('Duration or slots must be at least 1.', true);
            return;
        }

        // Calculate final price on submission
        const dataMap = type === 'Rental' ? VEHICLE_PRICES : SERVICE_PRICES;
        const basePrice = dataMap[model] || 0;
        const total = basePrice * qty;

        const payload = {
            fullName: name,
            email: email,
            phone: phone,
            bookingType: type,
            eVModel: model,
            bookingDate: new Date(date).toISOString(),
            daysOrSlots: qty,
            totalPrice: total
        };

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                showToast('Booking successfully reserved! Redirecting in 2s...', false);
                bookingForm.reset();
                
                // Set default dropdown state
                bookingTypeSelect.value = 'Rental';
                populateDropdown('Rental');
                updatePricing();

                // Redirect to homepage or catalog
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 2000);
            } else {
                const errText = await response.text();
                showToast(`Failed: ${errText || 'Server Error'}`, true);
            }
        } catch (error) {
            showToast('Network error, check server connection.', true);
            console.error(error);
        }
    });
}

// ==========================================
// 6. Admin Portal (CRUD client interface)
// ==========================================
function initAdminDashboard() {
    const loginForm = document.getElementById('admin-login-form');
    const authWall = document.getElementById('admin-auth');
    const dashboardWorkspace = document.getElementById('admin-dashboard');
    const logoutBtn = document.getElementById('btn-logout');
    const refreshBtn = document.getElementById('btn-refresh');

    if (!authWall) return; // Not on admin page

    const ADMIN_PASSCODE = 'admin2026';

    const checkSession = () => {
        if (sessionStorage.getItem('admin_authenticated') === 'true') {
            authWall.style.display = 'none';
            dashboardWorkspace.style.display = 'block';
            loadBookings();
        } else {
            authWall.style.display = 'block';
            dashboardWorkspace.style.display = 'none';
        }
    };

    // Authenticate submission
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputPass = document.getElementById('adminPasscode').value;
            
            if (inputPass === ADMIN_PASSCODE) {
                sessionStorage.setItem('admin_authenticated', 'true');
                showToast('Access Unlocked.', false);
                document.getElementById('adminPasscode').value = '';
                checkSession();
            } else {
                showToast('Invalid administrative passcode.', true);
            }
        });
    }

    // Logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('admin_authenticated');
            showToast('Logged out.', false);
            checkSession();
        });
    }

    // Refresh
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadBookings();
        });
    }

    // Check on startup
    checkSession();
}

// REST CRUD Operations: Read, Update, Delete

// A. READ Bookings from server
async function loadBookings() {
    const tableBody = document.getElementById('bookings-table-body');
    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="10" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                Loading reservations...
            </td>
        </tr>
    `;

    try {
        const response = await fetch('/api/bookings');
        if (!response.ok) throw new Error('Could not fetch records.');

        const bookings = await response.json();
        
        // Calculate Stats
        calculateDashboardStats(bookings);
        
        // Render Table
        if (bookings.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                        No bookings found in database.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = '';
        bookings.forEach(booking => {
            const tr = document.createElement('tr');
            
            // Format Date
            const dateObj = new Date(booking.bookingDate);
            const dateStr = dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
            
            // Status CSS class mapping
            let statusClass = 'status-pending';
            if (booking.status === 'Confirmed') statusClass = 'status-confirmed';
            else if (booking.status === 'Completed') statusClass = 'status-completed';
            else if (booking.status === 'Cancelled') statusClass = 'status-cancelled';

            tr.innerHTML = `
                <td>#${booking.id}</td>
                <td style="font-weight:600; color:var(--text-primary);">${escapeHtml(booking.fullName)}</td>
                <td>
                    <div style="font-size:0.85rem;">${escapeHtml(booking.email)}</div>
                    <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(booking.phone)}</div>
                </td>
                <td>
                    <span class="ev-type-badge">${booking.bookingType}</span>
                </td>
                <td style="color:var(--text-primary); font-weight:500;">${escapeHtml(booking.evModel)}</td>
                <td>${dateStr}</td>
                <td>${booking.daysOrSlots}</td>
                <td style="font-weight:700; color:var(--accent-primary); font-family:var(--font-heading);">$${booking.totalPrice.toFixed(2)}</td>
                <td>
                    <select onchange="updateBookingStatus(${booking.id}, this.value)" class="form-control" style="padding: 0.2rem 0.5rem; font-size: 0.75rem; background-color: var(--bg-surface); width: auto;">
                        <option value="Pending" ${booking.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Confirmed" ${booking.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="Completed" ${booking.status === 'Completed' ? 'selected' : ''}>Completed</option>
                        <option value="Cancelled" ${booking.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </td>
                <td>
                    <div class="actions-cell" style="justify-content: center;">
                        <button onclick="deleteBooking(${booking.id})" class="btn-action-icon btn-delete" title="Delete Booking">
                            <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                            </svg>
                        </button>
                    </div>
                </td>
            `;
            tableBody.appendChild(tr);
        });

    } catch (error) {
        showToast('Failed to load database bookings.', true);
        console.error(error);
        tableBody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 3rem; color: var(--danger);">
                    Error communicating with server API.
                </td>
            </tr>
        `;
    }
}

// B. CALCULATE stats dashboard
function calculateDashboardStats(bookings) {
    const total = bookings.length;
    let rentals = 0;
    let services = 0;
    let revenue = 0;

    bookings.forEach(b => {
        if (b.bookingType === 'Rental' && b.status !== 'Cancelled') {
            rentals++;
        } else if (b.bookingType === 'Service' && b.status !== 'Cancelled') {
            services++;
        }
        
        // Sum total revenues from Confirmed or Completed states
        if (b.status === 'Confirmed' || b.status === 'Completed') {
            revenue += b.totalPrice;
        }
    });

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-rentals').textContent = rentals;
    document.getElementById('stat-services').textContent = services;
    document.getElementById('stat-revenue').textContent = `$${revenue.toFixed(2)}`;
}

// C. UPDATE booking status (CRUD Update)
async function updateBookingStatus(id, newStatus) {
    try {
        const response = await fetch(`/api/bookings/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (response.ok) {
            showToast(`Booking #${id} status updated to ${newStatus}.`, false);
            // Reload database state
            loadBookings();
        } else {
            const err = await response.text();
            showToast(`Failed status update: ${err}`, true);
        }
    } catch (error) {
        showToast('Network error updating status.', true);
        console.error(error);
    }
}

// D. DELETE booking (CRUD Delete)
async function deleteBooking(id) {
    if (!confirm(`Are you sure you want to delete Booking #${id} from the database? This cannot be undone.`)) {
        return;
    }

    try {
        const response = await fetch(`/api/bookings/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            showToast(`Booking #${id} deleted from database.`, false);
            loadBookings();
        } else {
            showToast('Failed to delete booking record.', true);
        }
    } catch (error) {
        showToast('Network error deleting record.', true);
        console.error(error);
    }
}

// Helper to escape HTML tags to avoid XSS in dynamically rendered lists
function escapeHtml(str) {
    if (typeof str !== 'string') return '';
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
