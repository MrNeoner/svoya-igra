import React, { useEffect, useRef, useState } from 'react';
import type { MediaAsset } from '../types/game';
import { IconPause, IconPlay, IconRestart } from './Icons';

export const AudioPlayer: React.FC<{ src: string; audioRef: React.RefObject<HTMLAudioElement | null> }> = ({
  src,
  audioRef,
}) => {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggle = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const replay = () => {
    const el = audioRef.current;
    if (!el) return;
    el.currentTime = 0;
    void el.play().catch(() => {});
  };

  return (
    <div className="audio-box">
      <audio
        ref={audioRef}
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
      />
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: 40, height: 40, padding: 0, flexShrink: 0 }}
        onClick={toggle}
        aria-label={playing ? 'Пауза' : 'Воспроизвести'}
      >
        {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
      </button>

      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={progress}
        className="range-slider"
        aria-label="Перемотка аудио"
        onChange={(e) => {
          const val = Number(e.target.value);
          if (audioRef.current) audioRef.current.currentTime = val;
          setProgress(val);
        }}
      />

      <span className="tabular" style={{ fontSize: 12, color: 'var(--text-muted)', minWidth: 36, textAlign: 'right' }}>
        {Math.floor(progress)} с
      </span>

      <button type="button" className="icon-btn" onClick={replay} title="Сначала" aria-label="Сначала">
        <IconRestart size={16} />
      </button>
    </div>
  );
};

interface MediaViewProps {
  media: MediaAsset;
  fallbackAlt: string;
  /** Pauses playback, e.g. when the answer is shown */
  stopped?: boolean;
}

/** Image, video or audio that stops by itself when it leaves the screen. */
export const MediaView: React.FC<MediaViewProps> = ({ media, fallbackAlt, stopped = false }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    const video = videoRef.current;
    return () => {
      audio?.pause();
      video?.pause();
    };
  }, [media.src]);

  useEffect(() => {
    if (!stopped) return;
    audioRef.current?.pause();
    videoRef.current?.pause();
  }, [stopped]);

  if (media.type === 'image') {
    return (
      <div className="media-box is-image" style={{ maxWidth: 720 }}>
        <img src={media.src} alt={media.alt ?? fallbackAlt} className="media-img" />
      </div>
    );
  }

  if (media.type === 'video') {
    return (
      <div className="media-box is-video" style={{ maxWidth: 720 }}>
        <video ref={videoRef} src={media.src} controls playsInline className="media-video" />
      </div>
    );
  }

  return <AudioPlayer src={media.src} audioRef={audioRef} />;
};
