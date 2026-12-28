(function () {
    'use strict';

    const filters = document.querySelector('.filters');
    const buttons = filters.querySelectorAll('[data-filter]');
    const stories = document.querySelectorAll('[data-category]');

    function select(topic) {
        let count = 0;
        for (const story of stories) {
            story.hidden = topic !== '' && story.dataset.category !== topic;
            if (!story.hidden) count++;
        }
        for (const button of buttons) {
            button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
        }
        filters.querySelector('[role="status"]').textContent = count + (count === 1 ? ' article' : ' articles');
    }

    for (const button of buttons) {
        button.addEventListener('click', () => select(button.dataset.filter));
    }
    select('');
    filters.hidden = false;
})();
