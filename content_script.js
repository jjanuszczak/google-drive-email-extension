// content_script.js

(function() {
    /**
     * This script cleans up the Gmail UI when opened in 'Extension Mode' (via ?ext=1).
     * It hides the sidebar, header, and navigation to focus only on the draft editor.
     */
    
    const isExtensionMode = () => window.location.href.includes('ext=1');

    if (!isExtensionMode()) return;

    console.log("Drive Extension: Clean Popup Mode Active");

    // 1. Inject CSS to hide the "Gmail Shell"
    const style = document.createElement('style');
    style.innerHTML = `
        /* Hide Header/Search */
        header, .gb_qc, .gb_rc, .gb_tc { display: none !important; }
        
        /* Hide Sidebar/Nav */
        .ajl, .aeN, .brC { display: none !important; }
        
        /* Hide Top Toolbar */
        .G-atb { display: none !important; }
        
        /* Expand Main Content */
        .aeJ, .no { 
            width: 100% !important; 
            margin-left: 0 !important;
        }
        
        /* Remove padding/margins from the main view */
        .bkK, .bkL { padding: 0 !important; }
        
        /* Hide the "Loading" overlay if it gets stuck */
        #loading { display: none !important; }
    `;
    document.documentElement.appendChild(style);

    // 2. Fallback: If Gmail stays on the draft list instead of opening the editor,
    // we try to find the draft and click it.
    const autoClickDraft = () => {
        if (!window.location.hash.includes('#drafts/')) return;

        // Try every 500ms for up to 5 seconds
        let attempts = 0;
        const interval = setInterval(() => {
            attempts++;
            const draftEditor = document.querySelector('[role="main"] [role="region"]');
            
            // If the editor is already open, stop
            if (draftEditor) {
                console.log("Drive Extension: Editor detected.");
                clearInterval(interval);
                return;
            }

            // Otherwise, look for a row to click
            const rows = document.querySelectorAll('tr[role="row"]');
            if (rows.length > 0) {
                console.log("Drive Extension: Clicking draft row fallback.");
                rows[0].click();
                clearInterval(interval);
            }

            if (attempts > 10) clearInterval(interval);
        }, 500);
    };

    // Run the auto-clicker
    if (document.readyState === 'complete') {
        autoClickDraft();
    } else {
        window.addEventListener('load', autoClickDraft);
    }

})();
