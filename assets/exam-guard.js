(function () {
    let active = false;
    let violations = 0;
    let watermarkEl = null;
    let warningModal = null;
    let lastViolationAt = 0;

    const styleEl = document.createElement('style');
    styleEl.textContent = `
        .exam-protected {
            -webkit-user-select: none !important;
            -moz-user-select: none !important;
            -ms-user-select: none !important;
            user-select: none !important;
            -webkit-touch-callout: none !important;
        }
        .exam-blurred {
            filter: blur(18px) !important;
            pointer-events: none !important;
            transition: filter 0.1s ease;
        }
        @media print {
            body { display: none !important; }
        }
    `;
    document.head.appendChild(styleEl);

    function createWatermark(name) {
        if (watermarkEl) watermarkEl.remove();
        watermarkEl = document.createElement('div');
        watermarkEl.id = 'exam-watermark';
        watermarkEl.style.cssText = [
            'position:fixed',
            'inset:0',
            'z-index:35',
            'pointer-events:none',
            'overflow:hidden',
            'opacity:0.075',
            'display:grid',
            'grid-template-columns:repeat(3, 1fr)',
            'gap:48px',
            'padding:24px',
            'transform:rotate(-22deg) scale(1.2)'
        ].join(';');

        const label = `${(name || 'PESERTA').toUpperCase()} • NDOG! OFFICIAL • DILARANG SCREENSHOT`;
        let cells = '';
        for (let i = 0; i < 18; i++) {
            cells += `<div style="font-family:Outfit,sans-serif;font-weight:900;font-size:13px;color:#18181B;white-space:nowrap;text-align:center;">${label}</div>`;
        }
        watermarkEl.innerHTML = cells;
        document.body.appendChild(watermarkEl);
    }

    function createWarningModal() {
        if (warningModal) return;
        warningModal = document.createElement('div');
        warningModal.id = 'exam-guard-modal';
        warningModal.style.cssText = [
            'position:fixed',
            'inset:0',
            'z-index:9999',
            'display:none',
            'align-items:center',
            'justify-content:center',
            'background:rgba(0,0,0,0.75)',
            'backdrop-filter:blur(8px)',
            'padding:20px'
        ].join(';');
        warningModal.innerHTML = `
            <div style="background:#fff;border-radius:24px;max-width:420px;width:100%;padding:28px;text-align:center;box-shadow:0 25px 50px -12px rgba(0,0,0,0.4);">
                <div style="width:52px;height:52px;border-radius:16px;background:#FEF2F2;color:#DC2626;display:inline-flex;align-items:center;justify-content:center;font-size:24px;margin-bottom:14px;">⚠️</div>
                <h3 style="font-family:Outfit,sans-serif;font-weight:900;font-size:20px;color:#18181B;margin-bottom:8px;">Peringatan Anti-Curang!</h3>
                <p id="exam-guard-msg" style="font-size:13px;color:#52525B;line-height:1.6;margin-bottom:20px;"></p>
                <button id="exam-guard-resume" type="button" style="width:100%;padding:14px;border-radius:14px;background:#FF6B00;color:#fff;font-family:Outfit,sans-serif;font-weight:800;font-size:14px;border:none;cursor:pointer;">
                    Kembali ke Ujian
                </button>
            </div>
        `;
        document.body.appendChild(warningModal);
        document.getElementById('exam-guard-resume').addEventListener('click', () => {
            warningModal.style.display = 'none';
            const examCard = document.getElementById('exam-card');
            if (examCard) examCard.classList.remove('exam-blurred');
        });
    }

    function triggerViolation(reason) {
        if (!active) return;
        const now = Date.now();
        if (now - lastViolationAt < 1200) return;
        lastViolationAt = now;
        violations++;

        const examCard = document.getElementById('exam-card');
        if (examCard) examCard.classList.add('exam-blurred');

        createWarningModal();
        document.getElementById('exam-guard-msg').innerHTML =
            `Terdeteksi <strong>${reason}</strong> (Pelanggaran ke-<strong>${violations}</strong>).<br>Jumlah pelanggaran ini otomatis tercatat di laporan WhatsApp manajemen.`;
        warningModal.style.display = 'flex';
    }

    function onContextMenu(e) {
        if (active) e.preventDefault();
    }

    function onCopyCut(e) {
        if (active) e.preventDefault();
    }

    function onKeyDown(e) {
        if (!active) return;
        const key = (e.key || '').toLowerCase();
        if (key === 'printscreen') {
            e.preventDefault();
            triggerViolation('percobaan Screenshot (PrintScreen)');
            return;
        }
        if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'u', 's', 'p', 'a'].includes(key)) {
            e.preventDefault();
        }
        if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c', 's', '3', '4', '5'].includes(key))) {
            e.preventDefault();
            if (['3', '4', '5', 's'].includes(key)) {
                triggerViolation('percobaan Screenshot layar');
            }
        }
    }

    function onVisibilityChange() {
        if (active && document.hidden) {
            triggerViolation('berpindah tab / membuka aplikasi lain');
        }
    }

    function onWindowBlur() {
        if (active) {
            triggerViolation('keluar dari jendela ujian');
        }
    }

    window.ExamGuard = {
        start(staffName) {
            active = true;
            violations = 0;
            const examCard = document.getElementById('exam-card');
            if (examCard) examCard.classList.add('exam-protected');
            createWatermark(staffName);
            document.addEventListener('contextmenu', onContextMenu);
            document.addEventListener('copy', onCopyCut);
            document.addEventListener('cut', onCopyCut);
            document.addEventListener('keydown', onKeyDown);
            document.addEventListener('visibilitychange', onVisibilityChange);
            window.addEventListener('blur', onWindowBlur);
        },
        stop() {
            active = false;
            const examCard = document.getElementById('exam-card');
            if (examCard) {
                examCard.classList.remove('exam-protected');
                examCard.classList.remove('exam-blurred');
            }
            if (watermarkEl) {
                watermarkEl.remove();
                watermarkEl = null;
            }
            if (warningModal) {
                warningModal.style.display = 'none';
            }
            document.removeEventListener('contextmenu', onContextMenu);
            document.removeEventListener('copy', onCopyCut);
            document.removeEventListener('cut', onCopyCut);
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('blur', onWindowBlur);
        },
        getViolations() {
            return violations;
        }
    };
})();
