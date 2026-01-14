// content_script.js

(function() {
    const isExtensionMode = () => window.location.href.includes('ext=1');
    if (!isExtensionMode()) return;

    console.log("Drive Extension: Clean Popup Active");

    // 1. Inject CSS to isolate compose window
    const style = document.createElement('style');
    style.id = "drive-extension-styles";
    style.innerHTML = `
        body > *:not(.dw) { display: none !important; }
        header, .aeN, .gb_Sc, .G-atb, .aeH, .AO { display: none !important; }
        .dw, .AD, .M9 {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            display: block !important;
            z-index: 2147483647 !important;
            margin: 0 !important;
            padding: 0 !important;
            max-width: none !important;
            max-height: none !important;
            min-width: 100% !important;
            min-height: 100% !important;
            background: white !important;
        }
        .Ha, .Hl, .Hq { display: none !important; }
        .aoD { margin-top: 5px !important; }
        #loading { display: none !important; }
    `;
    document.documentElement.appendChild(style);

    // 2. Auto-click fallback to open the draft
    const autoClick = () => {
        const msgId = new URLSearchParams(window.location.hash.split('?')[1]).get('compose');
        if (!msgId) return;
        const interval = setInterval(() => {
            if (document.querySelector('.AD')) {
                clearInterval(interval);
                return;
            }
            const row = document.querySelector(`[data-legacy-message-id="${msgId}"]`);
            if (row) row.click();
        }, 500);
        setTimeout(() => clearInterval(interval), 10000);
    };
    window.addEventListener('load', autoClick);

    // 3. Monitor for "Sent" state
    let messageWasSent = false;
    
    const monitorSent = () => {
        // Strategy A: Mutation Observer for the "Message sent" snackbar
        const observer = new MutationObserver(() => {
            if (messageWasSent) return;
            
            // Look for any snackbar with "Sent" text
            const snacks = document.querySelectorAll('.vh'); // .vh is common for Gmail notifications
            for (const s of snacks) {
                if (s.innerText.toLowerCase().includes('sent')) {
                    console.log("Drive Extension: Sent detected via snackbar.");
                    triggerClose();
                    return;
                }
            }

            // Strategy B: If the compose window (.AD) was present but is now GONE
            const hasEditor = !!document.querySelector('.AD');
            if (window.hadEditorOnce && !hasEditor) {
                console.log("Drive Extension: Editor closed. Assuming sent/discarded.");
                triggerClose();
            }
            if (hasEditor) window.hadEditorOnce = true;
        });

        observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    };

    const triggerClose = () => {
        if (messageWasSent) return;
        messageWasSent = true;
        console.log("Drive Extension: Closing window in 1s...");
        setTimeout(() => window.close(), 1000);
    };

    // Also check periodically as a hard fallback
    setInterval(() => {
        if (window.hadEditorOnce && !document.querySelector('.AD')) {
            triggerClose();
        }
    }, 1000);

    if (document.body) monitorSent();
    else window.addEventListener('DOMContentLoaded', monitorSent);

})();
