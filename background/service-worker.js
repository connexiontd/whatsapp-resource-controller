// WhatsApp Resource Controller - Background Service Worker

// Default settings
const DEFAULT_SETTINGS = {
    hibernationEnabled: true,
    hibernationDelay: 300000, // 5 minutes
    blockAnimations: true,
    lazyLoading: true,
    autoSleep: true,
    autoSleepDelay: 600000, // 10 minutes
    darkModeOnSleep: true
};

// Track WhatsApp tabs
let whatsappTabs = new Map();

// Initialize settings on install
chrome.runtime.onInstalled.addListener(async () => {
    const stored = await chrome.storage.sync.get('settings');
    if (!stored.settings) {
        await chrome.storage.sync.set({ settings: DEFAULT_SETTINGS });
    }
    console.log('WhatsApp Resource Controller installed');
});

// Listen for tab updates
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (tab.url && tab.url.includes('web.whatsapp.com')) {
        whatsappTabs.set(tabId, {
            id: tabId,
            lastActive: Date.now(),
            hibernated: false
        });
    }
});

// Listen for tab removal
chrome.tabs.onRemoved.addListener((tabId) => {
    whatsappTabs.delete(tabId);
});

// Listen for tab activation
chrome.tabs.onActivated.addListener(async (activeInfo) => {
    const tab = await chrome.tabs.get(activeInfo.tabId);

    if (tab.url && tab.url.includes('web.whatsapp.com')) {
        // Update last active time
        const tabInfo = whatsappTabs.get(activeInfo.tabId);
        if (tabInfo) {
            tabInfo.lastActive = Date.now();
            tabInfo.hibernated = false;

            // Wake up the tab
            chrome.tabs.sendMessage(activeInfo.tabId, { action: 'wakeUp' });
        }
    }
});

// Check for hibernation periodically
setInterval(async () => {
    const { settings } = await chrome.storage.sync.get('settings');

    if (!settings?.hibernationEnabled) return;

    const activeTab = await getActiveTab();

    for (const [tabId, tabInfo] of whatsappTabs) {
        // Don't hibernate active tab
        if (activeTab && activeTab.id === tabId) continue;

        const timeSinceActive = Date.now() - tabInfo.lastActive;

        if (timeSinceActive > settings.hibernationDelay && !tabInfo.hibernated) {
            // Send hibernate message to content script
            try {
                await chrome.tabs.sendMessage(tabId, { action: 'hibernate' });
                tabInfo.hibernated = true;
                console.log(`Hibernated WhatsApp tab ${tabId}`);
            } catch (e) {
                // Tab might be closed or not ready
            }
        }
    }
}, 30000); // Check every 30 seconds

// Get currently active tab
async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
}

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getSettings') {
        chrome.storage.sync.get('settings').then(({ settings }) => {
            sendResponse({ settings: settings || DEFAULT_SETTINGS });
        });
        return true;
    }

    if (message.action === 'updateSettings') {
        chrome.storage.sync.set({ settings: message.settings }).then(() => {
            // Notify all WhatsApp tabs about settings change
            for (const [tabId] of whatsappTabs) {
                chrome.tabs.sendMessage(tabId, {
                    action: 'settingsUpdated',
                    settings: message.settings
                }).catch(() => { });
            }
            sendResponse({ success: true });
        });
        return true;
    }

    if (message.action === 'getStats') {
        sendResponse({
            activeWhatsAppTabs: whatsappTabs.size,
            hibernatedTabs: Array.from(whatsappTabs.values()).filter(t => t.hibernated).length
        });
        return true;
    }
});
