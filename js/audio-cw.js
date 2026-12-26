window.AudioCW = (() => {
    let audioCtx = null;
    let masterBus = null;
    let compressorNode = null;
    const enabled = true;

    const DOT_LEN = 0.13;
    const DASH_LEN = 0.45;
    const GAP_LEN = 0.18;
    const BASE_FREQ = 680;

    function ensureContext() {
        if (!audioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            audioCtx = new Ctx();

            compressorNode = audioCtx.createDynamicsCompressor();
            compressorNode.threshold.setValueAtTime(-16, audioCtx.currentTime);
            compressorNode.knee.setValueAtTime(14, audioCtx.currentTime);
            compressorNode.ratio.setValueAtTime(6, audioCtx.currentTime);
            compressorNode.attack.setValueAtTime(0.004, audioCtx.currentTime);
            compressorNode.release.setValueAtTime(0.12, audioCtx.currentTime);

            masterBus = audioCtx.createGain();
            masterBus.gain.setValueAtTime(2.0, audioCtx.currentTime);

            compressorNode.connect(masterBus);
            masterBus.connect(audioCtx.destination);
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    function scheduleElement(startTime, durationSec, freq = BASE_FREQ, peakGain = 0.85) {
        const ctx = ensureContext();
        if (!ctx || !compressorNode) return;

        const oscMain = ctx.createOscillator();
        oscMain.type = 'sine';
        oscMain.frequency.setValueAtTime(freq, startTime);

        const oscHarm = ctx.createOscillator();
        const harmGain = ctx.createGain();
        oscHarm.type = 'triangle';
        oscHarm.frequency.setValueAtTime(freq * 2, startTime);
        harmGain.gain.setValueAtTime(0.14, startTime);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1900, startTime);
        filter.Q.setValueAtTime(0.9, startTime);

        const env = ctx.createGain();
        const ramp = 0.012;
        const endTime = startTime + durationSec;

        env.gain.setValueAtTime(0.0001, startTime);
        env.gain.linearRampToValueAtTime(peakGain, startTime + ramp);
        env.gain.setValueAtTime(peakGain, Math.max(startTime + ramp, endTime - ramp));
        env.gain.exponentialRampToValueAtTime(0.0001, endTime);

        oscMain.connect(filter);
        oscHarm.connect(harmGain);
        harmGain.connect(filter);
        filter.connect(env);
        env.connect(compressorNode);

        oscMain.start(startTime);
        oscHarm.start(startTime);
        oscMain.stop(endTime + 0.04);
        oscHarm.stop(endTime + 0.04);
    }

    function playSignal(sig) {
        if (!enabled) return;
        const ctx = ensureContext();
        if (!ctx) return;
        scheduleElement(ctx.currentTime + 0.01, sig === '-' ? DASH_LEN : DOT_LEN, BASE_FREQ, 0.85);
    }

    function playSequence(code) {
        if (!code || !enabled) return;
        const ctx = ensureContext();
        if (!ctx) return;

        let offset = 0.02;
        for (const ch of code) {
            const dur = ch === '-' ? DASH_LEN : DOT_LEN;
            scheduleElement(ctx.currentTime + offset, dur, BASE_FREQ, 0.85);
            offset += dur + GAP_LEN;
        }
    }

    return { ensureContext, playSignal, playSequence };
})();
