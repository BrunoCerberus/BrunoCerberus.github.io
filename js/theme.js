(function () {
    'use strict';

    const root = document.documentElement;
    const toggle = document.getElementById('themeToggle');
    const color = document.querySelector('meta[name="theme-color"]');

    function sync() {
        const light = root.dataset.theme === 'light';
        toggle.setAttribute('aria-pressed', String(light));
        color.content = light ? '#f2f1ed' : '#101112';
    }

    sync();
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('theme', root.dataset.theme); } catch {}
        sync();
    });
})();
