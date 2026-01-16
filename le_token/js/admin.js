const API_URL = '../api/queue.php';
const REFRESH_INTERVAL = 10000; // 10 seconds

let selectedTokenId = null;

// Check authentication
if (sessionStorage.getItem('isLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadStatistics();
    loadTokens();
    loadCounters();
    
    // Setup event listeners
    setupEventListeners();
    
    // Auto refresh
    setInterval(loadStatistics, REFRESH_INTERVAL);
    setInterval(() => {
        if (document.getElementById('queueSection').classList.contains('active')) {
            loadTokens();
        }
    }, REFRESH_INTERVAL);
});

// Setup all event listeners
function setupEventListeners() {
    // Sidebar menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });
    
    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Refresh tokens button
    document.getElementById('refreshTokens').addEventListener('click', loadTokens);
    
    // Status filter
    document.getElementById('statusFilter').addEventListener('change', loadTokens);
    
    // Modal close
    document.querySelector('.modal-close').addEventListener('click', closeModal);
    document.querySelector('.modal').addEventListener('click', function(e) {
        if (e.target === this) closeModal();
    });
}

// Switch between sections
function switchSection(section) {
    // Update menu
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    // Update content
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(`${section}Section`).classList.add('active');
    
    // Load data for specific sections
    if (section === 'queue') {
        loadTokens();
    } else if (section === 'counters') {
        loadCounters();
    }
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_URL}?action=get_statistics`);
        const data = await response.json();
        
        if (data.success) {
            const stats = data.statistics;
            document.getElementById('totalTokens').textContent = stats.total_tokens || 0;
            document.getElementById('waitingTokens').textContent = stats.waiting || 0;
            document.getElementById('servingTokens').textContent = stats.serving || 0;
            document.getElementById('completedTokens').textContent = stats.completed || 0;
            document.getElementById('avgServiceTime').textContent = (stats.avg_service_time || 0) + ' min';
        }
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Load tokens
async function loadTokens() {
    try {
        const status = document.getElementById('statusFilter').value;
        const url = status ? `${API_URL}?action=get_tokens&status=${status}` : `${API_URL}?action=get_tokens`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            displayTokens(data.tokens);
        }
    } catch (error) {
        console.error('Error loading tokens:', error);
    }
}

// Display tokens in table
function displayTokens(tokens) {
    const tbody = document.getElementById('tokensTableBody');
    
    if (tokens.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-row">No tokens found</td></tr>';
        return;
    }
    
    tbody.innerHTML = '';
    
    tokens.forEach(token => {
        const row = document.createElement('tr');
        
        const statusClass = `status-${token.status}`;
        const time = new Date(token.created_at).toLocaleTimeString();
        
        row.innerHTML = `
            <td><strong>${token.token_number}</strong></td>
            <td>${token.service_type}</td>
            <td>${token.customer_name || '-'}</td>
            <td>${token.customer_mobile || '-'}</td>
            <td><span class="status-badge ${statusClass}">${token.status.toUpperCase()}</span></td>
            <td>${token.counter_name || '-'}</td>
            <td>${time}</td>
            <td>
                <div class="table-actions">
                    ${token.status === 'waiting' ? `<button class="btn-sm btn-call" onclick="openCallModal(${token.id}, '${token.token_number}')">Call</button>` : ''}
                    ${token.status === 'serving' ? `<button class="btn-sm btn-complete" onclick="completeToken(${token.id})">Complete</button>` : ''}
                    ${token.status === 'waiting' || token.status === 'serving' ? `<button class="btn-sm btn-cancel" onclick="cancelToken(${token.id})">Cancel</button>` : ''}
                </div>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// Load counters
async function loadCounters() {
    try {
        const response = await fetch(`${API_URL}?action=get_counters`);
        const data = await response.json();
        
        if (data.success) {
            displayCounters(data.counters);
            populateCounterSelect(data.counters);
        }
    } catch (error) {
        console.error('Error loading counters:', error);
    }
}

// Display counters
function displayCounters(counters) {
    const grid = document.getElementById('countersGrid');
    
    if (counters.length === 0) {
        grid.innerHTML = '<div class="loading-state">No counters found</div>';
        return;
    }
    
    grid.innerHTML = '';
    
    counters.forEach(counter => {
        const card = document.createElement('div');
        card.className = 'counter-card';
        card.innerHTML = `
            <div class="counter-header">
                <div class="counter-number">${counter.counter_number}</div>
                <span class="counter-status counter-active">${counter.is_active ? 'ACTIVE' : 'INACTIVE'}</span>
            </div>
            <div class="counter-name">${counter.counter_name}</div>
            <div class="counter-service">${counter.service_type}</div>
        `;
        grid.appendChild(card);
    });
}

// Populate counter select in modal
function populateCounterSelect(counters) {
    const select = document.getElementById('counterSelect');
    select.innerHTML = '<option value="">Choose counter...</option>';
    
    counters.forEach(counter => {
        const option = document.createElement('option');
        option.value = counter.id;
        option.textContent = `${counter.counter_name} (${counter.counter_number})`;
        select.appendChild(option);
    });
}

// Open call token modal
function openCallModal(tokenId, tokenNumber) {
    selectedTokenId = tokenId;
    document.getElementById('selectedTokenNumber').textContent = tokenNumber;
    document.getElementById('callTokenModal').classList.add('active');
}

// Close modal
function closeModal() {
    document.getElementById('callTokenModal').classList.remove('active');
    document.getElementById('counterSelect').value = '';
    selectedTokenId = null;
}

// Confirm call token
async function confirmCallToken() {
    const counterId = document.getElementById('counterSelect').value;
    
    if (!counterId) {
        alert('Please select a counter');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}?action=call_token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                token_id: selectedTokenId,
                counter_id: counterId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            closeModal();
            loadTokens();
            loadStatistics();
            alert('Token called successfully!');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error calling token:', error);
        alert('Failed to call token');
    }
}

// Complete token
async function completeToken(tokenId) {
    if (!confirm('Mark this token as completed?')) return;
    
    try {
        const response = await fetch(`${API_URL}?action=complete_token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token_id: tokenId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadTokens();
            loadStatistics();
            alert('Token completed successfully!');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error completing token:', error);
        alert('Failed to complete token');
    }
}

// Cancel token
async function cancelToken(tokenId) {
    if (!confirm('Cancel this token?')) return;
    
    try {
        const response = await fetch(`${API_URL}?action=cancel_token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token_id: tokenId })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadTokens();
            loadStatistics();
            alert('Token cancelled successfully!');
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error cancelling token:', error);
        alert('Failed to cancel token');
    }
}

// Logout
function logout() {
    sessionStorage.clear();
    window.location.href = 'login.html';
}
