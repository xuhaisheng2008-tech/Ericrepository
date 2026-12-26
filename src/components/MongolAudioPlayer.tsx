import { useEffect, useRef, useState } from 'react';

const TRACK = '/audio/under-the-eternal-blue-sky.mp3';

export function MongolAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.45);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      setAvailable(false);
      setPlaying(false);
    }
  }

  return (
    <section
      aria-label="Mongolian epic soundtrack"
      className="flex flex-wrap items-center gap-3 border border-rule bg-paper/90 px-3 py-2 text-sm text-ink shadow-sm"
    >
      <audio
        ref={audioRef}
        src={TRACK}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setAvailable(false)}
      />
      <span className="min-w-0">
        <span className="block text-[0.65rem] uppercase tracking-[0.16em] text-ink-faint">
          Steppe soundscape
        </span>
        <span className="block font-medium">长生天之下 · Under the Eternal Blue Sky</span>
      </span>
      <button
        type="button"
        onClick={togglePlayback}
        disabled={!available}
        className="border border-rule px-3 py-1.5 hover:bg-paper-deep disabled:cursor-not-allowed disabled:opacity-50"
      >
        {playing ? '暂停' : '播放'}
      </button>
      <button
        type="button"
        onClick={() => setMuted((value) => !value)}
        aria-pressed={muted}
        className="border border-rule px-2 py-1.5 hover:bg-paper-deep"
      >
        {muted ? '取消静音' : '静音'}
      </button>
      <label className="flex items-center gap-2 text-xs text-ink-soft">
        音量
        <input
          aria-label="音量"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="w-24 accent-[#9c3a28]"
        />
      </label>
      {!available && (
        <span role="status" className="basis-full text-xs text-ink-faint">
          音频文件尚未放入 public/audio/under-the-eternal-blue-sky.mp3。
        </span>
      )}
    </section>
  );
}
