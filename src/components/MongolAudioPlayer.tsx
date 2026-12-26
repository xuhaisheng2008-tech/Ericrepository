import { useEffect, useRef, useState } from 'react';

type AudioGraph = {
  context: AudioContext;
  master: GainNode;
  nodes: AudioNode[];
  timers: number[];
};

export function MongolAudioPlayer() {
  const graph = useRef<AudioGraph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.42);

  useEffect(() => {
    if (graph.current) graph.current.master.gain.value = muted ? 0 : volume;
  }, [muted, volume]);

  useEffect(() => () => {
    const active = graph.current;
    if (active) {
      active.timers.forEach(window.clearInterval);
      void active.context.close();
      graph.current = null;
    }
  }, []);

  function startSoundscape() {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.value = muted ? 0 : volume;
    master.connect(context.destination);
    const nodes: AudioNode[] = [];
    const addOsc = (frequency: number, type: OscillatorType, gain: number, detune = 0) => {
      const osc = context.createOscillator();
      const amp = context.createGain();
      osc.type = type;
      osc.frequency.value = frequency;
      osc.detune.value = detune;
      amp.gain.value = gain;
      osc.connect(amp).connect(master);
      osc.start();
      nodes.push(osc, amp);
      return { osc, amp };
    };

    // Layered harmonic drone evokes the overtone-rich texture of khöömei.
    [55, 110, 165, 220, 330, 440, 660].forEach((f, i) => {
      const { osc, amp } = addOsc(f, i < 2 ? 'sawtooth' : 'sine', i < 2 ? 0.045 : 0.012);
      const lfo = context.createOscillator();
      const depth = context.createGain();
      lfo.frequency.value = 0.08 + i * 0.013;
      depth.gain.value = f * 0.003;
      lfo.connect(depth).connect(osc.frequency);
      lfo.start();
      nodes.push(lfo, depth);
      if (i > 1) {
        const pan = context.createStereoPanner();
        pan.pan.value = (i % 2 ? -1 : 1) * 0.35;
        amp.disconnect();
        amp.connect(pan).connect(master);
        nodes.push(pan);
      }
    });

    // A bowed, horsehead-fiddle-like fifth, slowly breathing in the distance.
    [73.42, 110, 146.83].forEach((f, i) => {
      const { osc, amp } = addOsc(f, 'triangle', 0.025, i === 1 ? 4 : -3);
      const tremolo = context.createOscillator();
      const tremGain = context.createGain();
      tremolo.frequency.value = 0.16 + i * 0.04;
      tremGain.gain.value = 0.012;
      tremolo.connect(tremGain).connect(amp.gain);
      tremolo.start();
      nodes.push(tremolo, tremGain);
    });

    // Low, distant frame-drum pulses and a slow galloping accent.
    const drum = () => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(82, context.currentTime);
      osc.frequency.exponentialRampToValueAtTime(38, context.currentTime + 0.32);
      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.16, context.currentTime + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.48);
      osc.connect(gain).connect(master);
      osc.start();
      osc.stop(context.currentTime + 0.5);
    };
    const timer = window.setInterval(drum, 1900);
    const timer2 = window.setInterval(() => {
      const tick = context.createOscillator();
      const amp = context.createGain();
      tick.type = 'triangle';
      tick.frequency.value = 740;
      amp.gain.setValueAtTime(0.0001, context.currentTime);
      amp.gain.exponentialRampToValueAtTime(0.025, context.currentTime + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.12);
      tick.connect(amp).connect(master);
      tick.start();
      tick.stop(context.currentTime + 0.13);
    }, 950);
    graph.current = { context, master, nodes, timers: [timer, timer2] };
  }

  async function togglePlayback() {
    if (playing) {
      const active = graph.current;
      if (active) {
        active.timers.forEach(window.clearInterval);
        await active.context.close();
        graph.current = null;
      }
      setPlaying(false);
      return;
    }
    try {
      startSoundscape();
      if (graph.current) {
        await graph.current.context.resume();
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
    }
  }

  return (
    <section aria-label="Mongolian epic soundtrack" className="audio-player">
      <div className="audio-title">
        <span className="audio-kicker">STEPPE SOUNDSCAPE · SYNTHESIZED</span>
        <strong>长生天之下 · Under the Eternal Blue Sky</strong>
        <small>呼麦泛音氛围 · 马头琴音色 · 低沉战鼓脉冲</small>
      </div>
      <button type="button" onClick={togglePlayback} className="audio-button">{playing ? 'Ⅱ 暂停' : '▶ 播放'}</button>
      <button type="button" onClick={() => setMuted(v => !v)} aria-pressed={muted} className="audio-button secondary">{muted ? '取消静音' : '静音'}</button>
      <label className="volume-control">音量
        <input aria-label="音量" type="range" min="0" max="1" step="0.01" value={volume} onChange={e => setVolume(Number(e.target.value))}/>
      </label>
    </section>
  );
}
