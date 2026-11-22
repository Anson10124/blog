"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A silent, looping video. It plays on its own only while it is on screen, and
 * not at all for readers who ask for reduced motion; a button pauses and resumes.
 */
export function FlyThrough({
  mp4,
  webm,
  webmType = "video/webm",
  poster,
  label,
  ratio = "16 / 9",
}: {
  mp4: string;
  webm?: string;
  /** MIME type with codecs, so browsers that cannot decode it fall back to the MP4. */
  webmType?: string;
  poster: string;
  /** Describes the video for screen readers. */
  label: string;
  ratio?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Set when the reader pauses, so scrolling back does not restart it.
  const pausedByReader = useRef(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) pausedByReader.current = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedByReader.current) void element.play().catch(() => {});
        else if (!entry.isIntersecting) element.pause();
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) {
      pausedByReader.current = false;
      void element.play().catch(() => {});
    } else {
      pausedByReader.current = true;
      element.pause();
    }
  };

  return (
    <div className="relative overflow-hidden rounded-md bg-black" style={{ aspectRatio: ratio }}>
      <video
        ref={video}
        className="h-full w-full object-cover"
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {webm ? <source src={webm} type={webmType} /> : null}
        <source src={mp4} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        className="absolute right-3 bottom-3 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur hover:bg-black/80"
        aria-label={playing ? "Pause video" : "Play video"}
      >
        {playing ? "Pause" : "Play"}
      </button>
    </div>
  );
}
