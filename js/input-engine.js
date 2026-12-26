window.InputEngine = (() => {
    const LETTER_GAP_MS = 950;
    let currentMorse = '';
    let translatedText = '';
    let autoCommitTimer = null;
    let enterDownTime = null;
    let ui = {};

    function syncDisplay() {
        if (ui.morseLive) ui.morseLive.textContent = currentMorse || '...';
        if (ui.textOutput) ui.textOutput.textContent = translatedText || 'SIAP...';
    }

    function commitLetter() {
        clearTimeout(autoCommitTimer);
        if (!currentMorse) return;
        const huruf = window.MorseData.REVERSE_MAP[currentMorse] || '?';
        translatedText += huruf;
        currentMorse = '';
        syncDisplay();
        window.TreeView.highlightPath('');
    }

    function pushSignal(sig, { fromWhistle = false, silent = false } = {}) {
        clearTimeout(autoCommitTimer);
        if (currentMorse.length >= 5) return;
        currentMorse += sig;
        syncDisplay();
        window.TreeView.highlightPath(currentMorse);

        if (!silent) window.AudioCW.playSignal(sig);
        if (!fromWhistle) autoCommitTimer = setTimeout(commitLetter, LETTER_GAP_MS);
    }

    function selectNode(code) {
        clearTimeout(autoCommitTimer);
        currentMorse = code;
        syncDisplay();
        window.TreeView.highlightPath(code);
        window.AudioCW.playSequence(code);
        commitLetter();
    }

    function addSpace() {
        commitLetter();
        if (translatedText && !translatedText.endsWith(' ')) {
            translatedText += ' ';
            syncDisplay();
        }
    }

    function backspace() {
        clearTimeout(autoCommitTimer);
        if (currentMorse.length > 0) {
            currentMorse = currentMorse.slice(0, -1);
            syncDisplay();
            window.TreeView.highlightPath(currentMorse);
        } else if (translatedText.length > 0) {
            translatedText = translatedText.slice(0, -1);
            syncDisplay();
        }
    }

    function reset() {
        clearTimeout(autoCommitTimer);
        currentMorse = '';
        translatedText = '';
        syncDisplay();
        window.TreeView.highlightPath('');
    }

    function hasPendingMorse() {
        return currentMorse.length > 0;
    }

    function init(elements) {
        ui = elements;
        syncDisplay();

        document.getElementById('keyDotBtn')?.addEventListener('click', () => pushSignal('.'));
        document.getElementById('keyDashBtn')?.addEventListener('click', () => pushSignal('-'));
        document.getElementById('keySpaceBtn')?.addEventListener('click', addSpace);
        document.getElementById('keyCommitBtn')?.addEventListener('click', commitLetter);
        document.getElementById('keyBackBtn')?.addEventListener('click', backspace);
        document.getElementById('clearBtn')?.addEventListener('click', reset);

        document.addEventListener('keydown', e => {
            const pohonEl = document.getElementById('tab-pohon');
            if (!pohonEl || pohonEl.classList.contains('hidden')) return;
            if (e.code === 'Enter') {
                e.preventDefault();
                if (enterDownTime === null) enterDownTime = performance.now();
            } else if (e.code === 'Space') {
                e.preventDefault();
                addSpace();
            } else if (e.code === 'Backspace') {
                e.preventDefault();
                backspace();
            }
        });

        document.addEventListener('keyup', e => {
            if (e.code === 'Enter' && enterDownTime !== null) {
                const dur = performance.now() - enterDownTime;
                enterDownTime = null;
                pushSignal(dur < 240 ? '.' : '-');
            }
        });
    }

    return { init, pushSignal, selectNode, commitLetter, reset, hasPendingMorse, LETTER_GAP_MS };
})();
