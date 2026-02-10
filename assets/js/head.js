(function() {
    // 1. Anti-FOUC: Hide document immediately
    document.documentElement.style.visibility = 'hidden';
    document.documentElement.classList.add('loading');

    // 2. Calculate paths
    const scriptSrc = document.currentScript.src;
    const cssUrl = new URL('../../styles.css', scriptSrc).href;

    // 3. Load CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssUrl;
    
    // 4. Handle CSS Load Completion
    link.onload = function() {
        // Once CSS is loaded, we can show the document (but keep loader active)
        document.documentElement.style.visibility = 'visible';
    };

    document.head.appendChild(link);

    // 5. Load Fonts
    const fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    fontLink.href = 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(fontLink);

    // 6. Apply Theme immediately to prevent flash
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }
})();
