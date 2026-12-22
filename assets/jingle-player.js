(function () {
    const scriptEl = document.currentScript;
    const baseAssetUrl = scriptEl
        ? scriptEl.src.replace(/jingle-player\.js(\?.*)?$/, '')
        : 'assets/';
    const AUDIO_SRC = baseAssetUrl + 'jingle-ndog.mp3';
    const STORAGE_PAUSED = 'ndog_jingle_paused';
    const STORAGE_TIME = 'ndog_jingle_time';

    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.volume = 0.45;
    audio.preload = 'auto';

    // Restore playback position when navigating between pages
    const savedTime = parseFloat(sessionStorage.getItem(STORAGE_TIME) || '0');
    if (!Number.isNaN(savedTime) && savedTime > 0) {
        audio.addEventListener('loadedmetadata', () => {
            if (savedTime < audio.duration) {
                audio.currentTime = savedTime;
            }
        }, { once: true });
    }

    let isPlaying = false;
    let userPaused = sessionStorage.getItem(STORAGE_PAUSED) === '1';

    // Create floating Play/Pause pill button (bottom-left)
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'ndog-jingle-btn';
    btn.setAttribute('aria-label', 'Putar atau jeda jingle NDOG Official');
    btn.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'left:20px',
        'z-index:45',
        'display:inline-flex',
        'align-items:center',
        'gap:8px',
        'padding:10px 16px',
        'border-radius:9999px',
        'background:rgba(24,24,27,0.92)',
        'color:#ffffff',
        'font-family:"Outfit","Plus Jakarta Sans",sans-serif',
        'font-size:12px',
        'font-weight:700',
        'border:1px solid rgba(255,107,0,0.45)',
        'box-shadow:0 10px 25px -5px rgba(0,0,0,0.28)',
        'backdrop-filter:blur(10px)',
        'cursor:pointer',
        'transition:transform 0.2s ease, background-color 0.2s ease'
    ].join(';');

    function updateButton() {
        if (isPlaying) {
            btn.innerHTML = '<span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:#FF6B00;box-shadow:0 0 8px #FF6B00;"></span><span>🔊 Jeda Lagu NDOG!</span>';
        } else {
            btn.innerHTML = '<span>▶️ Putar Jingle NDOG!</span>';
        }
    }

    function tryPlay() {
        if (userPaused) return;
        const promise = audio.play();
        if (promise && typeof promise.then === 'function') {
            promise.then(() => {
                isPlaying = true;
                updateButton();
                removeUnlockListeners();
            }).catch(() => {
                isPlaying = false;
                updateButton();
            });
        }
    }

    function unlockOnInteraction(e) {
        if (e.target && btn.contains(e.target)) return;
        if (!userPaused && !isPlaying) {
            tryPlay();
        }
    }

    function removeUnlockListeners() {
        document.removeEventListener('pointerdown', unlockOnInteraction);
        document.removeEventListener('keydown', unlockOnInteraction);
        document.removeEventListener('touchstart', unlockOnInteraction);
    }

    btn.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            isPlaying = false;
            userPaused = true;
            sessionStorage.setItem(STORAGE_PAUSED, '1');
            updateButton();
        } else {
            userPaused = false;
            sessionStorage.setItem(STORAGE_PAUSED, '0');
            audio.play().then(() => {
                isPlaying = true;
                updateButton();
                removeUnlockListeners();
            }).catch(() => {});
        }
    });

    window.addEventListener('pagehide', () => {
        if (!audio.paused) {
            sessionStorage.setItem(STORAGE_TIME, String(audio.currentTime));
        }
    });

    function mount() {
        document.body.appendChild(btn);
        updateButton();
        if (!userPaused) {
            tryPlay();
            document.addEventListener('pointerdown', unlockOnInteraction, { passive: true });
            document.addEventListener('keydown', unlockOnInteraction, { passive: true });
            document.addEventListener('touchstart', unlockOnInteraction, { passive: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mount);
    } else {
        mount();
    }
})();
