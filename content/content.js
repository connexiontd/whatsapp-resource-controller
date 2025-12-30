// WhatsApp Resource Controller - Content Script

(function () {
    'use strict';

    let settings = {};
    let isHibernated = false;
    let isSleeping = false;
    let lastActivityTime = Date.now();
    let inactivityCheckInterval = null;
    let originalAnimations = new Map();

    // Initialize
    async function init() {
        // Get settings
        const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
        settings = response.settings;

        applySettings();
        startInactivityMonitor();

        console.log('WhatsApp Resource Controller initialized');
    }

    // Apply current settings
    function applySettings() {
        if (settings.blockAnimations) {
            blockAnimations();
        } else {
            unblockAnimations();
        }

        if (settings.lazyLoading) {
            enableLazyLoading();
        }
    }

    // Block animations (GIFs, stickers, etc.)
    function blockAnimations() {
        document.body.classList.add('wrc-no-animations');

        // Pause all videos
        document.querySelectorAll('video').forEach(video => {
            if (!video.paused) {
                originalAnimations.set(video, { wasPlaying: true });
                video.pause();
            }
        });

        // Replace animated images with static versions
        document.querySelectorAll('img[src*=".gif"], img[src*="animated"]').forEach(img => {
            if (!img.dataset.wrcOriginalSrc) {
                img.dataset.wrcOriginalSrc = img.src;
                // Add class to stop animation via CSS
                img.classList.add('wrc-static-img');
            }
        });
    }

    // Unblock animations
    function unblockAnimations() {
        document.body.classList.remove('wrc-no-animations');

        // Resume videos
        originalAnimations.forEach((state, video) => {
            if (state.wasPlaying && video.paused) {
                video.play().catch(() => { });
            }
        });
        originalAnimations.clear();

        // Restore animated images
        document.querySelectorAll('img[data-wrc-original-src]').forEach(img => {
            img.classList.remove('wrc-static-img');
        });
    }

    // Enable lazy loading for images
    function enableLazyLoading() {
        // Observe new images and add lazy loading
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeName === 'IMG') {
                        node.loading = 'lazy';
                    } else if (node.querySelectorAll) {
                        node.querySelectorAll('img').forEach(img => {
                            img.loading = 'lazy';
                        });
                    }
                });
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        // Apply to existing images
        document.querySelectorAll('img').forEach(img => {
            img.loading = 'lazy';
        });
    }

    // Start monitoring user inactivity
    function startInactivityMonitor() {
        const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart'];

        activityEvents.forEach(event => {
            document.addEventListener(event, () => {
                lastActivityTime = Date.now();

                if (isSleeping) {
                    wakeFromSleep();
                }
            }, { passive: true });
        });

        // Check for inactivity periodically
        inactivityCheckInterval = setInterval(() => {
            if (!settings.autoSleep) return;

            const inactiveTime = Date.now() - lastActivityTime;

            if (inactiveTime > settings.autoSleepDelay && !isSleeping && !isHibernated) {
                enterSleepMode();
            }
        }, 10000); // Check every 10 seconds
    }

    // Enter sleep mode (reduced activity but still shows notifications)
    function enterSleepMode() {
        isSleeping = true;
        document.body.classList.add('wrc-sleeping');

        if (settings.darkModeOnSleep) {
            document.body.classList.add('wrc-dark-overlay');
        }

        // Reduce update frequency
        reduceUpdates();

        console.log('WhatsApp Resource Controller: Entering sleep mode');
    }

    // Wake from sleep mode
    function wakeFromSleep() {
        isSleeping = false;
        document.body.classList.remove('wrc-sleeping', 'wrc-dark-overlay');

        // Restore normal updates
        restoreUpdates();

        console.log('WhatsApp Resource Controller: Waking from sleep');
    }

    // Hibernate (deep sleep, minimal activity)
    function hibernate() {
        isHibernated = true;
        document.body.classList.add('wrc-hibernated');

        // Stop most JavaScript activity
        blockAnimations();

        // Disconnect mutation observers to reduce CPU
        if (window.wrcObservers) {
            window.wrcObservers.forEach(obs => obs.disconnect());
        }

        console.log('WhatsApp Resource Controller: Hibernated');
    }

    // Wake up from hibernation
    function wakeUp() {
        isHibernated = false;
        isSleeping = false;
        document.body.classList.remove('wrc-hibernated', 'wrc-sleeping', 'wrc-dark-overlay');

        applySettings();
        lastActivityTime = Date.now();

        console.log('WhatsApp Resource Controller: Woke up');
    }

    // Reduce DOM updates during sleep
    function reduceUpdates() {
        // Add a subtle dark overlay to indicate sleep state
        if (!document.getElementById('wrc-sleep-overlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'wrc-sleep-overlay';
            overlay.innerHTML = `
        <div class="wrc-sleep-message">
          <span>💤 Modo ahorro de energía</span>
          <small>Mueve el ratón para despertar</small>
        </div>
      `;
            document.body.appendChild(overlay);
        }
    }

    // Restore normal updates
    function restoreUpdates() {
        const overlay = document.getElementById('wrc-sleep-overlay');
        if (overlay) {
            overlay.remove();
        }
    }

    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        switch (message.action) {
            case 'hibernate':
                hibernate();
                sendResponse({ success: true });
                break;

            case 'wakeUp':
                wakeUp();
                sendResponse({ success: true });
                break;

            case 'settingsUpdated':
                settings = message.settings;
                applySettings();
                sendResponse({ success: true });
                break;

            case 'getStatus':
                sendResponse({
                    isHibernated,
                    isSleeping,
                    lastActivityTime
                });
                break;
        }
        return true;
    });

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
