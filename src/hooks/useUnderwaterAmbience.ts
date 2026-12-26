import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Pure Web Audio API underwater ambience toggle.
 * Off by default; starts only on explicit user click. Zero external audio files.
 */
export function useUnderwaterAmbience() {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (bubbleTimerRef.current !== null) {
      window.clearInterval(bubbleTimerRef.current);
      bubbleTimerRef.current = null;
    }
    if (masterRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      masterRef.current.gain.cancelScheduledValues(now);
      masterRef.current.gain.linearRampToValueAtTime(0, now + 0.3);
    }
    window.setTimeout(() => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => undefined);
        ctxRef.current = null;
        masterRef.current = null;
      }
    }, 350);
    setEnabled(false);
  }, []);

  const start = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.8);
      master.connect(ctx.destination);

      // Gentle filtered brown-ish noise evoking muffled pool water
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 2.4;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(240, ctx.currentTime);
      filter.Q.setValueAtTime(1.8, ctx.currentTime);

      // Subtle slow wave modulation on filter cutoff
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(75, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      noise.connect(filter);
      filter.connect(master);

      noise.start();
      lfo.start();

      // Occasional soft water bubble plink
      const timer = window.setInterval(() => {
        if (!ctxRef.current || ctxRef.current.state !== 'running') return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const baseFreq = 260 + Math.random() * 280;
        const t = ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.9, t + 0.14);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.06, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + 0.18);
      }, 2800);

      ctxRef.current = ctx;
      masterRef.current = master;
      bubbleTimerRef.current = timer;
      setEnabled(true);
    } catch {
      setEnabled(false);
    }
  }, []);

  const toggle = useCallback(() => {
    if (enabled) stop();
    else start();
  }, [enabled, start, stop]);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) {
        window.clearInterval(bubbleTimerRef.current);
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  return { enabled, toggle };
}
