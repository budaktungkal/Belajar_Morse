window.QuizMenu = (() => {
    const STORAGE_TAB_KEY = 'morse_active_tab';
    let jenis = 'h2m';
    let level = 'easy';
    let onTabSwitchCallback = null;

    function getRequestedTab() {
        const hashTab = (window.location.hash || '').replace(/^#/, '').toLowerCase();
        if (['pohon', 'materi', 'kuis'].includes(hashTab)) {
            return hashTab;
        }
        try {
            const saved = (sessionStorage.getItem(STORAGE_TAB_KEY) || '').toLowerCase();
            if (['pohon', 'materi', 'kuis'].includes(saved)) {
                return saved;
            }
        } catch (_) {}
        return 'pohon';
    }

    function activateTab(target, onTabSwitch) {
        const validTarget = ['pohon', 'materi', 'kuis'].includes(target) ? target : 'pohon';
        if (typeof onTabSwitch === 'function') {
            onTabSwitchCallback = onTabSwitch;
        }

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === validTarget);
        });

        document.getElementById('tab-pohon')?.classList.toggle('hidden', validTarget !== 'pohon');
        document.getElementById('tab-materi')?.classList.toggle('hidden', validTarget !== 'materi');
        document.getElementById('tab-kuis')?.classList.toggle('hidden', validTarget !== 'kuis');

        try {
            sessionStorage.setItem(STORAGE_TAB_KEY, validTarget);
        } catch (_) {}

        if (validTarget === 'kuis' && window.Skoring?.renderTable) {
            window.Skoring.renderTable(
                document.getElementById('menuScoringTableBody'),
                document.getElementById('menuScoringSummary')
            );
        }

        if (typeof onTabSwitchCallback === 'function') {
            onTabSwitchCallback(validTarget);
        }
    }

    function init(onTabSwitch) {
        onTabSwitchCallback = typeof onTabSwitch === 'function' ? onTabSwitch : null;

        document.querySelectorAll('#jenisKuis .chip').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#jenisKuis .chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                jenis = btn.dataset.jenis || 'h2m';
            });
        });

        document.querySelectorAll('#levelKuis .chip').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#levelKuis .chip').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                level = btn.dataset.level || 'easy';
            });
        });

        document.getElementById('openQuizBtn')?.addEventListener('click', () => {
            try {
                sessionStorage.setItem(STORAGE_TAB_KEY, 'kuis');
            } catch (_) {}
            const url = `kuis.html?jenis=${encodeURIComponent(jenis)}&level=${encodeURIComponent(level)}`;
            window.location.href = url;
        });

        document.getElementById('menuResetScoreBtn')?.addEventListener('click', () => {
            if (window.Skoring?.clearHistory) {
                window.Skoring.clearHistory();
            }
            if (window.Skoring?.renderTable) {
                window.Skoring.renderTable(
                    document.getElementById('menuScoringTableBody'),
                    document.getElementById('menuScoringSummary')
                );
            }
        });

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.dataset.tab || 'pohon';
                try {
                    history.replaceState(null, '', `#${target}`);
                } catch (_) {
                    window.location.hash = target;
                }
                activateTab(target);
            });
        });

        window.addEventListener('hashchange', () => {
            activateTab(getRequestedTab());
        });

        window.addEventListener('pageshow', () => {
            activateTab(getRequestedTab());
        });

        activateTab(getRequestedTab());
    }

    return { init, activateTab, getRequestedTab };
})();