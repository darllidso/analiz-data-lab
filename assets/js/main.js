document.addEventListener('DOMContentLoaded', () => {
    // 1. Loader Control (1 second)
    const loader = document.getElementById('page-loader');
    const LOADER_TIME = 1000; // 1 second

    setTimeout(() => {
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                document.documentElement.classList.remove('loading');
            }, 500);
        }
    }, LOADER_TIME);

    // 2. Dark Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');

    if (currentTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeToggle) themeToggle.innerHTML = '☀️ Light Mode';
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                themeToggle.innerHTML = '🌙 Dark Mode';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeToggle.innerHTML = '☀️ Light Mode';
            }
        });
    }

    // 3. Sidebar Control
    const btnSobre = document.getElementById('btn-sobre-mim');
    const sidebar = document.getElementById('analiz-sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (btnSobre && sidebar && overlay) {
        btnSobre.addEventListener('click', () => {
            const isActive = sidebar.classList.contains('active');
            if (isActive) {
                sidebar.classList.remove('active');
                overlay.classList.remove('active');
                btnSobre.classList.remove('active');
                btnSobre.innerHTML = 'Sobre mim';
            } else {
                sidebar.classList.add('active');
                overlay.classList.add('active');
                btnSobre.classList.add('active');
                btnSobre.innerHTML = '&times; Fechar';
            }
        });

        const close = () => {
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            btnSobre.classList.remove('active');
            btnSobre.innerHTML = 'Sobre mim';
        };

        overlay.addEventListener('click', close);
    }

    // 4. Typewriter Effect for Name
    const typewriterElement = document.querySelector('.typewriter');
    if (typewriterElement) {
        try {
            const names = JSON.parse(typewriterElement.getAttribute('data-names'));
            let currentNameIndex = 0;
            let currentCharIndex = 0;
            let isDeleting = false;
            const typingSpeed = 100; // ms por caractere
            const deletingSpeed = 50; // ms por caractere
            const pauseTime = 2000; // pausa entre nomes

            const type = () => {
                const currentName = names[currentNameIndex];
                const displayText = currentName.substring(0, currentCharIndex);
                typewriterElement.textContent = displayText;

                if (!isDeleting && currentCharIndex < currentName.length) {
                    currentCharIndex++;
                    setTimeout(type, typingSpeed);
                } else if (isDeleting && currentCharIndex > 0) {
                    currentCharIndex--;
                    setTimeout(type, deletingSpeed);
                } else if (!isDeleting && currentCharIndex === currentName.length) {
                    // Pausa antes de deletar
                    setTimeout(() => {
                        isDeleting = true;
                        type();
                    }, pauseTime);
                } else if (isDeleting && currentCharIndex === 0) {
                    // Muda para proximo nome
                    isDeleting = false;
                    currentNameIndex = (currentNameIndex + 1) % names.length;
                    setTimeout(type, 500);
                }
            };

            type();
        } catch (error) {
            console.error('Erro no typewriter effect:', error);
        }
    }
});
