const API_URL = 'api/queue.php';
const REFRESH_INTERVAL = 5000; // 5 seconds

// Initialize display board
document.addEventListener('DOMContentLoaded', function() {
    updateTime();
    loadDisplayData();
    
    // Update time every second
    setInterval(updateTime, 1000);
    
    // Refresh display data every 5 seconds
    setInterval(loadDisplayData, REFRESH_INTERVAL);
});

// Update current time display
function updateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('currentTime').textContent = now.toLocaleDateString('en-US', options);
}

// Load and display queue data
async function loadDisplayData() {
    try {
        const response = await fetch(`${API_URL}?action=get_display_data`);
        const data = await response.json();
        
        if (data.success) {
            displayServingTokens(data.serving);
            displayWaitingTokens(data.waiting);
        }
    } catch (error) {
        console.error('Error loading display data:', error);
    }
}

// Display currently serving tokens
function displayServingTokens(servingTokens) {
    const servingList = document.getElementById('servingList');
    
    if (servingTokens.length === 0) {
        servingList.innerHTML = '<div class="empty-state">No tokens being served currently</div>';
        return;
    }
    
    servingList.innerHTML = '';
    
    servingTokens.forEach(token => {
        const servingItem = document.createElement('div');
        servingItem.className = 'serving-item';
        servingItem.innerHTML = `
            <div>
                <div class="serving-token">${token.token_number}</div>
                <div style="font-size: 1.2rem; opacity: 0.9;">${token.service_type}</div>
            </div>
            <div class="serving-counter">
                <span class="counter-label">Please proceed to</span>
                <div>${token.counter_name}</div>
            </div>
        `;
        servingList.appendChild(servingItem);
    });
}

// Display waiting queue information
function displayWaitingTokens(waitingTokens) {
    const waitingList = document.getElementById('waitingList');
    
    if (waitingTokens.length === 0) {
        waitingList.innerHTML = '<div class="empty-state">No tokens waiting</div>';
        return;
    }
    
    waitingList.innerHTML = '';
    
    waitingTokens.forEach(item => {
        const waitingItem = document.createElement('div');
        waitingItem.className = 'waiting-item';
        waitingItem.innerHTML = `
            <div class="waiting-service">${item.service_type}</div>
            <div class="waiting-count">${item.count}</div>
            <div style="font-size: 0.9rem; opacity: 0.7;">Waiting</div>
        `;
        waitingList.appendChild(waitingItem);
    });
}
