(() => {
    const morseMap = window.MorseData?.MORSE_MAP || {};
    const codeToLetter = new Map();

    Object.entries(morseMap).forEach(([letter, code]) => {
        if (typeof letter === 'string' && typeof code === 'string' && /^[.-]+$/.test(code)) {
            codeToLetter.set(code, letter.toUpperCase());
        }
    });

    let currentCode = '';
    let decodedText = '';
    let hasStarted = false;
    let treeBuilt = false;
    let enterDownAt = 0;

    const morseLiveEl = document.getElementById('morseLive');
    const textOutputEl = document.getElementById('textOutput');

    function syncDisplay() {
        if (morseLiveEl) {
            morseLiveEl.textContent = currentCode || '...';
        }
        if (textOutputEl) {
            if (!hasStarted && !decodedText) {
                textOutputEl.textContent = 'SIAP...';
            } else {
                textOutputEl.textContent = decodedText || '...';
            }
        }
        window.TreeView?.highlightCode?.(currentCode);
    }

    function pushSymbol(sym) {
        if (sym !== '.' && sym !== '-') return;
        hasStarted = true;
        currentCode += sym;
        syncDisplay();
    }

    function commitLetter() {
        if (!currentCode) return;
        const letter = codeToLetter.get(currentCode) || '?';
        hasStarted = true;
        decodedText += letter;
        currentCode = '';
        syncDisplay();
    }

    function addSpace() {
        hasStarted = true;
        if (!decodedText.endsWith(' ')) {
            decodedText += ' ';
        }
        currentCode = '';
        syncDisplay();
    }

    function backspace() {
        if (currentCode.length > 0) {
            currentCode = currentCode.slice(0, -1);
        } else if (decodedText.length > 0) {
            decodedText = decodedText.slice(0, -1);
        }
        syncDisplay();
    }

    function resetAll() {
        currentCode = '';
        decodedText = '';
        hasStarted = false;
        syncDisplay();
    }

    function ensureTreeRendered() {
        const treeContainer = document.getElementById('morseTree');
        if (!treeContainer) return;

        if (!treeBuilt && window.TreeView && typeof window.TreeView.buildTree === 'function') {
            window.TreeView.buildTree(morseMap, (letter, code) => {
                hasStarted = true;
                currentCode = code;
                decodedText += letter;
                syncDisplay();
                window.AudioCW?.playSequence?.(code);
            });
            treeBuilt = true;
        }

        requestAnimationFrame(() => {
            window.TreeView?.updateScale?.();
        });
    }

    // Bind tombol Keypad Manual (selalu aktif)
    document.getElementById('keyDotBtn')?.addEventListener('click', () => pushSymbol('.'));
    document.getElementById('keyDashBtn')?.addEventListener('click', () => pushSymbol('-'));
    document.getElementById('keySpaceBtn')?.addEventListener('click', addSpace);
    document.getElementById('keyCommitBtn')?.addEventListener('click', commitLetter);
    document.getElementById('keyBackBtn')?.addEventListener('click', backspace);
    document.getElementById('clearBtn')?.addEventListener('click', resetAll);

    // Dukungan keyboard dasar saat berada di tab Pohon Morse
    window.addEventListener('keydown', (e) => {
        const tag = e.target?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea') return;
        if (document.getElementById('tab-pohon')?.classList.contains('hidden')) return;

        if (e.key === 'Enter') {
            e.preventDefault();
            if (!enterDownAt) enterDownAt = performance.now();
        } else if (e.key === ' ') {
            e.preventDefault();
            addSpace();
        } else if (e.key === 'Backspace') {
            e.preventDefault();
            backspace();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key !== 'Enter' || !enterDownAt) return;
        const heldMs = performance.now() - enterDownAt;
        enterDownAt = 0;
        pushSymbol(heldMs >= 420 ? '-' : '.');
    });

    window.QuizMenu?.init?.(() => {
        if (!document.getElementById('tab-pohon')?.classList.contains('hidden')) {
            ensureTreeRendered();
        }
    });

    const initialTab = window.QuizMenu?.getRequestedTab?.() || 'pohon';
    if (initialTab === 'pohon') {
        ensureTreeRendered();
    }
    syncDisplay();

    window.addEventListener('resize', () => {
        if (!document.getElementById('tab-pohon')?.classList.contains('hidden')) {
            ensureTreeRendered();
        }
    });
})();