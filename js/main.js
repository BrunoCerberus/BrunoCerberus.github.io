(function () {
    'use strict';

    const doc = document;
    const root = doc.documentElement;
    const $ = selector => doc.querySelector(selector);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

    $('#year').textContent = new Date().getFullYear();
    setupTheme();
    setupNav();
    setupClock();
    setupViewer();
    setupSound();
    setupContact();
    setupGlobe();

    function setupTheme() {
        const toggle = $('#themeToggle');
        function sync() {
            const light = root.dataset.theme === 'light';
            toggle.setAttribute('aria-pressed', String(light));
            $('meta[name="theme-color"]').content = light ? '#f2f1ed' : '#101112';
        }
        sync();
        toggle.addEventListener('click', () => {
            root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
            try { localStorage.setItem('theme', root.dataset.theme); } catch {}
            sync();
        });
    }

    function setupNav() {
        const nav = $('nav');
        const menu = $('#navLinks');
        const toggle = $('#menuToggle');
        const links = [...menu.querySelectorAll('a')];

        function setOpen(open) {
            menu.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', String(open));
        }
        toggle.addEventListener('click', () => {
            const open = !menu.classList.contains('open');
            setOpen(open);
            if (open) links[0].focus({ preventScroll: true });
        });
        doc.addEventListener('click', event => {
            if (!toggle.contains(event.target)) setOpen(false);
        });
        doc.addEventListener('focusin', event => {
            if (!nav.contains(event.target)) setOpen(false);
        });
        doc.addEventListener('keydown', event => {
            if (event.key === 'Escape' && menu.classList.contains('open')) {
                setOpen(false);
                toggle.focus();
            }
        });
        matchMedia('(max-width: 768px)').addEventListener('change', () => setOpen(false));

        // Read layout once per scroll or content resize, including native disclosures.
        let pending = false;
        const sections = links.map(link => $(link.hash));
        function update() {
            pending = false;
            const threshold = nav.offsetHeight + innerHeight * .2;
            let active = -1;
            sections.forEach((section, index) => {
                const bounds = section.getBoundingClientRect();
                if (bounds.top <= threshold && bounds.bottom > threshold) active = index;
            });
            if (scrollY + innerHeight >= root.scrollHeight - 2) active = links.length - 1;
            links.forEach((link, index) => {
                if (index === active) link.setAttribute('aria-current', 'page');
                else link.removeAttribute('aria-current');
            });
        }
        function queue() {
            if (!pending) requestAnimationFrame(update);
            pending = true;
        }
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        new ResizeObserver(queue).observe($('main'));
        update();
    }

    function setupClock() {
        const time = $('#localTime');
        const format = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit'
        });
        function tick() {
            const now = new Date();
            time.dateTime = now.toISOString();
            time.textContent = format.format(now) + ' BRT';
            setTimeout(tick, 60000 - Date.now() % 60000);
        }
        tick();
    }

    function setupViewer() {
        const dialog = $('#viewer');
        $('#expand').addEventListener('click', () => dialog.showModal());
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
    }

    function setupSound() {
        const button = $('#sound');
        if (!window.AudioContext) {
            button.hidden = true;
            return;
        }
        let context;
        let output;
        let timer;
        let enabled = false;

        // A quiet, slowly changing chord sequence. Create audio only on request.
        function start() {
            context = new AudioContext();
            output = context.createGain();
            output.gain.value = 0;
            output.connect(context.destination);
            const chords = [[38, 57, 61, 64, 66], [35, 54, 57, 62, 66],
                [31, 55, 59, 62, 69], [33, 52, 59, 61, 64]];
            let step = 0;
            function play() {
                if (doc.hidden) { timer = setTimeout(play, 7000); return; }
                const chord = chords[step++ % chords.length];
                chord.forEach((note, i) => {
                    const tone = context.createOscillator();
                    tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
                    const envelope = context.createGain();
                    const t = context.currentTime + i * .42;
                    envelope.gain.setValueAtTime(0, t);
                    envelope.gain.linearRampToValueAtTime(i ? .028 : .055, t + 2);
                    envelope.gain.exponentialRampToValueAtTime(.0001, t + 11);
                    tone.connect(envelope).connect(output);
                    tone.start(t);
                    tone.stop(t + 11);
                });
                timer = setTimeout(play, 7000);
            }
            play();
        }

        button.addEventListener('click', () => {
            if (!context) start();
            enabled = !enabled;
            button.setAttribute('aria-pressed', String(enabled));
            button.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
            if (enabled) {
                context.resume();
                output.gain.setTargetAtTime(1, context.currentTime, .2);
            } else {
                clearTimeout(timer);
                output.gain.setTargetAtTime(0, context.currentTime, .035);
                const previous = context;
                setTimeout(() => previous.close(), 240);
                context = null;
            }
        });
        doc.addEventListener('visibilitychange', () => {
            if (!enabled) return;
            if (doc.hidden) context.suspend();
            else context.resume();
        });
    }

    function setupContact() {
        const email = $('.email');
        const copy = $('#copyEmail');
        let reset;
        copy.addEventListener('click', async () => {
            const label = copy.querySelector('span');
            try {
                await navigator.clipboard.writeText(email.textContent.trim());
                label.textContent = 'Copied';
            } catch {
                const range = doc.createRange();
                range.selectNodeContents(email);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                label.textContent = 'Email selected';
            }
            clearTimeout(reset);
            reset = setTimeout(() => { label.textContent = 'Copy email'; }, 2500);
        });

        const form = $('#contactForm');
        form.addEventListener('invalid', event => event.target.setAttribute('aria-invalid', 'true'), true);
        form.addEventListener('input', event => {
            event.target.removeAttribute('aria-invalid');
            event.target.setCustomValidity('');
        });
        form.addEventListener('submit', event => {
            event.preventDefault();
            const data = new FormData(form);
            for (const [key, value] of data) {
                if (!value.trim()) {
                    const input = form.elements.namedItem(key);
                    input.setCustomValidity('Please fill in this field.');
                    input.reportValidity();
                    return;
                }
            }
            const body = data.get('message').trim() + '\r\n\r\n' + data.get('name').trim() + '\r\n' + data.get('email');
            location.href = form.action + '?subject=' + encodeURIComponent(data.get('subject').trim())
                + '&body=' + encodeURIComponent(body);
        });
    }

    /* ---------- Globe (cobe, lazy-loaded; its own RAF runs only while on screen) ---------- */
    function setupGlobe() {
        var canvas = $('#globe');
        if (!('IntersectionObserver' in window)) { canvas.classList.add('unavailable'); return; }
        var stage = canvas.parentElement;
        var HOME = [-20.67, -40.5];
        var CITIES = [
            { id: 'paypal', location: [37.34, -121.89] },
            { id: 'venmo', location: [40.71, -74.01] },
            { id: 'whoop', location: [42.36, -71.06] }
        ];
        var globe = null, loading = false, visible = false, raf = 0, last = 0;
        var phi = 4.71 + 35 * Math.PI / 180, theta = 0.25, vel = 0, drag = null;

        function palette() {
            var light = root.getAttribute('data-theme') === 'light';
            var accent = light ? [0.2, 0.42, 0.85] : [0.5, 0.7, 1];
            var ember = light ? [0.86, 0.45, 0.2] : [1, 0.7, 0.48];
            return {
                dark: light ? 0 : 1,
                diffuse: light ? 1.4 : 1.2,
                mapBrightness: light ? 5 : 7,
                baseColor: light ? [0.93, 0.94, 0.97] : [0.3, 0.34, 0.45],
                glowColor: light ? [0.8, 0.86, 0.97] : [0.3, 0.44, 0.8],
                markerColor: accent,
                arcColor: accent,
                markers: [{ id: 'home', location: HOME, size: 0.06, color: ember }].concat(CITIES.map(function (c) {
                    return { id: c.id, location: c.location, size: 0.04 };
                }))
            };
        }

        function frame(t) {
            raf = 0;
            var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
            last = t;
            if (!drag) {
                phi += (reduce.matches ? 0 : 0.09 * dt) + vel;
                vel *= 0.92;
                if (Math.abs(vel) < 1e-4) vel = 0;
            }
            globe.update({ phi: phi, theta: theta });
            if (visible && !doc.hidden && (!reduce.matches || drag || vel)) raf = requestAnimationFrame(frame);
            else last = 0;
        }
        function spin() { if (globe && !raf) raf = requestAnimationFrame(frame); }

        function load() {
            loading = true;
            import('https://cdn.jsdelivr.net/npm/cobe@2.0.1/+esm').then(function (mod) {
                var w = stage.clientWidth;
                var opts = palette();
                opts.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
                opts.width = w; opts.height = w;
                opts.phi = phi; opts.theta = theta;
                opts.mapSamples = 16000; opts.scale = 1;
                opts.arcs = CITIES.map(function (c) { return { from: HOME, to: c.location }; });
                opts.arcWidth = 0.9; opts.arcHeight = 0.45; opts.markerElevation = 0.015;
                globe = mod.default(canvas, opts);
                canvas.classList.add('is-ready');
                // The map texture decodes asynchronously, even on a stationary globe.
                if (reduce.matches) setTimeout(spin, 300);
                spin();
                new ResizeObserver(function () {
                    var size = stage.clientWidth;
                    globe.update({ width: size, height: size });
                    spin();
                }).observe(stage);
                new MutationObserver(function () { globe.update(palette()); spin(); })
                    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
            }).catch(function () { canvas.classList.add('unavailable'); });
        }

        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
            if (visible && !globe && !loading) load();
            spin();
        }, { rootMargin: '200px 0px' }).observe(stage);
        doc.addEventListener('visibilitychange', spin);
        reduce.addEventListener('change', spin);

        canvas.addEventListener('pointerdown', function (e) {
            drag = { x: e.clientX, phi: phi };
            vel = 0;
            canvas.setPointerCapture(e.pointerId);
            canvas.classList.add('is-dragging');
            spin();
        });
        canvas.addEventListener('pointermove', function (e) {
            if (!drag) return;
            var next = drag.phi + (e.clientX - drag.x) / 180;
            vel = clamp(next - phi, -0.08, 0.08);
            phi = next;
        });
        var release = function () {
            if (!drag) return;
            drag = null;
            if (reduce.matches) vel = 0;
            canvas.classList.remove('is-dragging');
            spin();
        };
        canvas.addEventListener('pointerup', release);
        canvas.addEventListener('pointercancel', release);
    }
})();
