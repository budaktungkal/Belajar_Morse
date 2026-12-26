window.Skoring = (() => {
    const STORAGE_KEY = 'morse_skoring_history_v1';
    const NAME_PREFIX = '__MORSE_SKORING__:';
    let memoryCache = [];

    function readFromWindowName() {
        try {
            const raw = window.name || '';
            const idx = raw.indexOf(NAME_PREFIX);
            if (idx === -1) return null;
            const parsed = JSON.parse(raw.slice(idx + NAME_PREFIX.length));
            return Array.isArray(parsed) ? parsed : null;
        } catch (_) {
            return null;
        }
    }

    function writeToWindowName(list) {
        try {
            const encoded = NAME_PREFIX + JSON.stringify(list.slice(-50));
            const raw = window.name || '';
            const idx = raw.indexOf(NAME_PREFIX);
            window.name = idx === -1
                ? (raw ? raw + ' ' : '') + encoded
                : raw.slice(0, idx) + encoded;
        } catch (_) {}
    }

    function loadHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    memoryCache = parsed;
                    writeToWindowName(parsed);
                    return parsed;
                }
            }
        } catch (_) {}

        const fromName = readFromWindowName();
        if (Array.isArray(fromName)) {
            memoryCache = fromName;
            return fromName;
        }

        return Array.isArray(memoryCache) ? memoryCache : [];
    }

    function saveHistory(list) {
        const clean = Array.isArray(list) ? list.slice(-50) : [];
        memoryCache = clean;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
        } catch (_) {}
        writeToWindowName(clean);
    }

    function formatTime(date = new Date()) {
        try {
            return date.toLocaleString('id-ID', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (_) {
            return date.toISOString().slice(0, 16).replace('T', ' ');
        }
    }

    function formatJenis(jenis) {
        return {
            h2m: 'Huruf → Sandi',
            m2h: 'Sandi → Huruf',
            mix: 'Campuran'
        }[jenis] || (jenis || '-');
    }

    function formatLevel(level) {
        return {
            easy: 'Easy',
            medium: 'Medium',
            hard: 'Hard'
        }[level] || (level || '-');
    }

    function recordSession(payload = {}) {
        const history = loadHistory();
        const score = Number(payload.score ?? payload.poin ?? 0) || 0;
        const correct = Number(payload.correct ?? payload.benar ?? 0) || 0;
        const total = Number(payload.total ?? 10) || 10;

        const prevEntry = history.length > 0 ? history[history.length - 1] : null;
        const hasPrev = prevEntry !== null;
        const prevScore = hasPrev ? Number(prevEntry.score ?? 0) : score;
        const delta = hasPrev ? score - prevScore : 0;

        const entry = {
            run: history.length + 1,
            time: payload.time || formatTime(),
            jenis: payload.jenis || 'h2m',
            level: payload.level || 'easy',
            correct,
            total,
            score,
            delta,
            hasPrev
        };

        history.push(entry);
        saveHistory(history);
        return entry;
    }

    function clearHistory() {
        memoryCache = [];
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
        try {
            const raw = window.name || '';
            const idx = raw.indexOf(NAME_PREFIX);
            if (idx !== -1) {
                window.name = raw.slice(0, idx).trim();
            }
        } catch (_) {}
    }

    function renderTable(tbodyEl, summaryEl) {
        const tbody = tbodyEl || document.getElementById('menuScoringTableBody');
        const summary = summaryEl || document.getElementById('menuScoringSummary');
        const history = loadHistory();

        if (summary) {
            if (!history.length) {
                summary.textContent = 'Belum ada riwayat bermain. Selesaikan satu sesi kuis untuk melihat poin.';
            } else {
                const best = Math.max(...history.map(h => Number(h.score) || 0));
                summary.textContent = `Total ${history.length}x main • Skor tertinggi: ${best}`;
            }
        }

        if (!tbody) return;

        if (!history.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#64748b;">Belum ada data skor tersimpan.</td></tr>';
            return;
        }

        const rows = [...history].reverse().map((item, idx) => {
            const runNo = item.run || (history.length - idx);
            return `
                <tr>
                    <td>#${runNo}</td>
                    <td>${item.time || '-'}</td>
                    <td>${formatJenis(item.jenis)}</td>
                    <td>${formatLevel(item.level)}</td>
                    <td>${item.correct}/${item.total}</td>
                    <td><b>${item.score}</b></td>
                </tr>
            `;
        });

        tbody.innerHTML = rows.join('');
    }

    return {
        loadHistory,
        recordSession,
        saveSession: recordSession,
        addResult: recordSession,
        clearHistory,
        renderTable
    };
})();