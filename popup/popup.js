// WhatsApp Resource Controller - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
    // Get DOM elements
    const elements = {
        hibernationEnabled: document.getElementById('hibernationEnabled'),
        blockAnimations: document.getElementById('blockAnimations'),
        lazyLoading: document.getElementById('lazyLoading'),
        autoSleep: document.getElementById('autoSleep'),
        darkModeOnSleep: document.getElementById('darkModeOnSleep'),
        tabCount: document.getElementById('tabCount'),
        hibernatedCount: document.getElementById('hibernatedCount')
    };

    // Load current settings
    const { settings } = await chrome.runtime.sendMessage({ action: 'getSettings' });

    if (settings) {
        elements.hibernationEnabled.checked = settings.hibernationEnabled;
        elements.blockAnimations.checked = settings.blockAnimations;
        elements.lazyLoading.checked = settings.lazyLoading;
        elements.autoSleep.checked = settings.autoSleep;
        elements.darkModeOnSleep.checked = settings.darkModeOnSleep;
    }

    // Load stats
    updateStats();

    // Add event listeners for toggles
    const toggles = [
        'hibernationEnabled',
        'blockAnimations',
        'lazyLoading',
        'autoSleep',
        'darkModeOnSleep'
    ];

    toggles.forEach(toggle => {
        elements[toggle].addEventListener('change', async () => {
            const newSettings = {
                hibernationEnabled: elements.hibernationEnabled.checked,
                blockAnimations: elements.blockAnimations.checked,
                lazyLoading: elements.lazyLoading.checked,
                autoSleep: elements.autoSleep.checked,
                darkModeOnSleep: elements.darkModeOnSleep.checked,
                hibernationDelay: settings?.hibernationDelay || 300000,
                autoSleepDelay: settings?.autoSleepDelay || 600000
            };

            await chrome.runtime.sendMessage({
                action: 'updateSettings',
                settings: newSettings
            });

            // Visual feedback
            const parent = elements[toggle].closest('.control-item');
            parent.style.borderColor = 'rgba(37, 211, 102, 0.5)';
            setTimeout(() => {
                parent.style.borderColor = '';
            }, 300);
        });
    });

    // Update stats periodically
    setInterval(updateStats, 2000);

    async function updateStats() {
        try {
            const stats = await chrome.runtime.sendMessage({ action: 'getStats' });
            if (stats) {
                elements.tabCount.textContent = stats.activeWhatsAppTabs;
                elements.hibernatedCount.textContent = stats.hibernatedTabs;
            }
        } catch (e) {
            // Extension context might be invalid
        }
    }
});
