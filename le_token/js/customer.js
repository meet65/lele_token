const API_URL = 'api/queue.php';

// Load service types on page load
document.addEventListener('DOMContentLoaded', function() {
    loadServiceTypes();
});

// Load service types from API
async function loadServiceTypes() {
    try {
        const response = await fetch(`${API_URL}?action=get_service_types`);
        const data = await response.json();
        
        if (data.success) {
            const serviceSelect = document.getElementById('serviceType');
            serviceSelect.innerHTML = '<option value="">Choose a service...</option>';
            
            data.services.forEach(service => {
                const option = document.createElement('option');
                option.value = service.service_name;
                option.textContent = `${service.service_name} (${service.service_code})`;
                serviceSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

// Handle form submission
document.getElementById('tokenForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = {
        service_type: document.getElementById('serviceType').value,
        customer_name: document.getElementById('customerName').value,
        customer_mobile: document.getElementById('customerMobile').value,
        priority: 'normal'
    };
    
    try {
        const response = await fetch(`${API_URL}?action=generate_token`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Hide form and show token display
            document.querySelector('.token-form-card').style.display = 'none';
            
            const tokenDisplay = document.getElementById('tokenDisplay');
            tokenDisplay.style.display = 'block';
            
            // Update token information
            document.getElementById('tokenNumber').textContent = data.token_number;
            document.getElementById('serviceTypeDisplay').textContent = data.service_type;
            document.getElementById('queuePosition').textContent = data.queue_position;
            
            // Scroll to token display
            tokenDisplay.scrollIntoView({ behavior: 'smooth' });
            
            // Add print button
            const printBtn = document.createElement('button');
            printBtn.className = 'secondary-btn';
            printBtn.innerHTML = '🖨️ Print Token';
            printBtn.style.marginTop = '10px';
            printBtn.onclick = function() {
                printToken(data.token_number, data.service_type, data.queue_position, formData.customer_name);
            };
            
            const existingBtn = document.getElementById('newTokenBtn');
            if (!document.querySelector('.print-token-btn')) {
                printBtn.classList.add('print-token-btn');
                existingBtn.parentNode.insertBefore(printBtn, existingBtn);
            }
        } else {
            alert('Error: ' + data.message);
        }
    } catch (error) {
        console.error('Error generating token:', error);
        alert('Failed to generate token. Please try again.');
    }
});

// Handle new token button
document.getElementById('newTokenBtn').addEventListener('click', function() {
    document.querySelector('.token-form-card').style.display = 'block';
    document.getElementById('tokenDisplay').style.display = 'none';
    document.getElementById('tokenForm').reset();
    
    // Remove print button if exists
    const printBtn = document.querySelector('.print-token-btn');
    if (printBtn) printBtn.remove();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// Print token function
function printToken(tokenNumber, serviceType, queuePosition, customerName = '') {
    const printUrl = `print-token.html?token=${tokenNumber}&service=${encodeURIComponent(serviceType)}&position=${queuePosition}&name=${encodeURIComponent(customerName)}`;
    window.open(printUrl, '_blank', 'width=400,height=600');
}
