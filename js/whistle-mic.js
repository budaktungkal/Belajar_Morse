window.WhistleMic = (() => {
    const MIN_HZ = 900;
    const MAX_HZ = 3400;
    const MAG_THRESHOLD = 155;
    const DOT_MAX_MS = 270;

    let stream = null;
    let source = null;
    let analyser = null;
    let rafId = null;
    let listening = false;

    let active = false;
    let startMs = 0;
    let lastActiveMs = 0;
    let cooldownUntil = 0;

    let callbacks = {
        onStatus: () => {},
        onSignal: () => {},
        onGapCommit: () => {}
    };

    function setButtonState(btn) {
        if (!btn) return;
        btn.textContent = listening ? '🛑 Stop Mic Peluit: ON' : '🎤 Mode Mic Peluit: OFF';
        btn.classList.toggle('listening', listening);
    }

    function stop(btn) {
        listening = false;
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        if (source) source.disconnect();
        source = null;
        if (stream) stream.getTracks().forEach(t => t.stop());
        stream = null;
        analyser = null;
        setButtonState(btn);
        callbacks.onStatus('Mic dimatikan. Suara CW saat klik huruf tetap aktif.');
    }

    async function start(btn, letterGapMs) {
        if (!navigator.mediaDevices?.getUserMedia) {
            callbacks.onStatus('Browser tidak mendukung akses mikrofon.');
            return;
        }
        try {
            const ctx = window.AudioCW.ensureContext();
            stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true }
            });

            source = ctx.createMediaStreamSource(stream);
            analyser = ctx.createAnalyser();
            analyser.fftSize = 2048;
            analyser.smoothingTimeConstant = 0.35;
            source.connect(analyser);

            const freqData = new Uint8Array(analyser.frequencyBinCount);
            const binSize = (ctx.sampleRate / 2) / freqData.length;
            const minBin = Math.max(1, Math.floor(MIN_HZ / binSize));
            const maxBin = Math.min(freqData.length - 1, Math.ceil(MAX_HZ / binSize));

            listening = true;
            active = false;
            cooldownUntil = performance.now() + 250;
            setButtonState(btn);
            callbacks.onStatus('Mendengarkan peluit... tiup pendek (.) atau panjang (-).');

            const loop = () => {
                if (!listening || !analyser) return;
                analyser.getByteFrequencyData(freqData);

                let peakMag = 0;
                let peakHz = 0;
                for (let i = minBin; i <= maxBin; i++) {
                    if (freqData[i] > peakMag) {
                        peakMag = freqData[i];
                        peakHz = i * binSize;
                    }
                }

                const now = performance.now();
                if (now > cooldownUntil && peakMag >= MAG_THRESHOLD) {
                    lastActiveMs = now;
                    if (!active) {
                        active = true;
                        startMs = now;
                        callbacks.onStatus(`Peluit terdeteksi (~${Math.round(peakHz)} Hz)...`);
                    }
                } else if (active && now - lastActiveMs > 90) {
                    const durMs = lastActiveMs - startMs;
                    active = false;
                    cooldownUntil = now + 110;
                    if (durMs >= 75) {
                        const sig = durMs < DOT_MAX_MS ? '.' : '-';
                        callbacks.onSignal(sig);
                        callbacks.onStatus(`Terbaca ${sig === '.' ? 'TITIK (.)' : 'STRIP (-)'} (${Math.round(durMs)} ms)`);
                    }
                } else if (!active && now - lastActiveMs > letterGapMs) {
                    callbacks.onGapCommit();
                }
                rafId = requestAnimationFrame(loop);
            };
            rafId = requestAnimationFrame(loop);
        } catch {
            stop(btn);
            callbacks.onStatus('Izin mic ditolak atau gagal diakses. Gunakan HTTPS/localhost.');
        }
    }

    function init(opts) {
        callbacks = { ...callbacks, ...opts };
    }

    return { init, start, stop, isListening: () => listening };
})();
