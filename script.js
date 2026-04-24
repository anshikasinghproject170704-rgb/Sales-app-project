document.addEventListener('DOMContentLoaded', () => {
    const leadForm = document.getElementById('lead-form');
    const searchInput = document.getElementById('search-leads');
    const leadsBody = document.getElementById('leads-body');
    const emptyState = document.getElementById('empty-state');
    const tableContainer = document.querySelector('.table-container');

    // Load initial leads from localStorage, or start empty
    let leads = JSON.parse(localStorage.getItem('salesLeads')) || [];

    // Add some dummy data if empty for demo purposes
    if (leads.length === 0) {
        leads = [
            { id: '1', name: 'Acme Corp', phone: '+1 800 555 0199', status: 'New' },
            { id: '2', name: 'Global Tech', phone: '+1 888 555 0122', status: 'Interested' },
            { id: '3', name: 'Startup Inc.', phone: '+1 877 555 0144', status: 'Follow-up' }
        ];
        saveLeads();
    }

    // Initial render
    renderLeads();

    // Form Submit Handler
    leadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('lead-name').value.trim();
        const phone = document.getElementById('lead-phone').value.trim();
        const status = document.getElementById('lead-status').value;

        if (name && phone && status) {
            const newLead = {
                id: Date.now().toString(),
                name,
                phone,
                status
            };

            leads.push(newLead);
            saveLeads();
            
            // Add a small animation to the row when adding
            renderLeads();
            
            // Highlight the newly added row
            const newRow = leadsBody.lastElementChild;
            if (newRow) {
                newRow.style.backgroundColor = '#dbeafe';
                setTimeout(() => {
                    newRow.style.transition = 'background-color 1s ease';
                    newRow.style.backgroundColor = '';
                }, 500);
            }

            leadForm.reset();
        }
    });

    // Search Input Handler
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        renderLeads(searchTerm);
    });

    // Delete Lead (Event Delegation)
    leadsBody.addEventListener('click', (e) => {
        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const row = deleteBtn.closest('tr');
            const id = deleteBtn.dataset.id;
            
            // Animate row removal
            row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            row.style.opacity = '0';
            row.style.transform = 'translateX(20px)';
            
            setTimeout(() => {
                leads = leads.filter(lead => lead.id !== id);
                saveLeads();
                renderLeads(searchInput.value.toLowerCase());
            }, 300);
        }
    });

    function saveLeads() {
        localStorage.setItem('salesLeads', JSON.stringify(leads));
    }

    function renderLeads(searchTerm = '') {
        leadsBody.innerHTML = '';

        const filteredLeads = leads.filter(lead => 
            lead.name.toLowerCase().includes(searchTerm)
        );

        if (filteredLeads.length === 0) {
            tableContainer.classList.add('hidden');
            emptyState.classList.remove('hidden');
        } else {
            tableContainer.classList.remove('hidden');
            emptyState.classList.add('hidden');

            filteredLeads.forEach(lead => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><strong>${escapeHTML(lead.name)}</strong></td>
                    <td style="color: var(--text-secondary);">${escapeHTML(lead.phone)}</td>
                    <td><span class="status-badge status-${lead.status.replace(/\s+/g, '-')}">${lead.status}</span></td>
                    <td class="text-right">
                        <button class="delete-btn" data-id="${lead.id}" title="Delete Lead">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                        </button>
                    </td>
                `;
                leadsBody.appendChild(tr);
            });
        }
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
