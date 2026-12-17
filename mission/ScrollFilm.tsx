'use client';

import { useEffect, useRef } from 'react';

const desktopMotion = '(min-width: 901px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (scripting: enabled)';
const frameRate = 24;
let supportsBufferedFilm = true;

type Placement = 'hero' | 'journey' | 'section';

function scrollProgress(scene: HTMLElement, stage: HTMLElement | null, placement: Placement) {
  const { top, height } = scene.getBoundingClientRect();
  if (stage) {
    const distance = scene.offsetHeight - stage.offsetHeight;
    return distance > 0 ? (stage.getBoundingClientRect().top - top) / distance : 0;
  }

  if (placement === 'journey') {
    return (window.innerHeight * 0.53 - top) / height;
  }

  // Let scenes near the footer finish by the end of the available scroll range.
  const documentTop = window.scrollY + top;
  const start = Math.max(0, documentTop - window.innerHeight * 0.92);
  const end = Math.min(document.documentElement.scrollHeight - window.innerHeight, documentTop - window.innerHeight * 0.15);
  return end > start ? (window.scrollY - start) / (end - start) : 0;
}

export function ScrollFilm({ src, placement = 'section' }: { readonly src: string; readonly placement?: Placement }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const container = { hero: '.hero-flight', journey: '.journey-path', section: '.mission-visual' }[placement];
    const scene = video.closest<HTMLElement>(container);
    const stage = placement === 'hero' ? video.closest<HTMLElement>('.hero') : null;
    if (!scene || (placement === 'hero' && !stage)) return;

    const preference = matchMedia(desktopMotion);
    let disposeFilm: (() => void) | undefined;

    function startFilm(video: HTMLVideoElement, scene: HTMLElement) {
      const steps = Array.from(scene.querySelectorAll<HTMLElement>('.trajectory [data-step]'));
      const transfer = new AbortController();
      let update = 0;
      let nearby = false;
      let requested = false;
      let localSource: string | undefined;

      function seekToScroll() {
        update = 0;
        const progress = Math.min(1, Math.max(0, scrollProgress(scene, stage, placement)));
        if (steps.length) {
          const index = Math.min(steps.length - 1, Math.floor(progress * steps.length));
          const current = steps[index]?.dataset.step;
          if (current && scene.dataset.current !== current) scene.dataset.current = current;
        }

        if (video.seeking || video.error || !Number.isFinite(video.duration)) return;
        const lastFrame = Math.round(video.duration * frameRate) - 1;
        const frame = Math.round(progress * lastFrame);
        // Seek inside each frame to avoid landing on a timestamp boundary.
        const time = frame === 0 ? 0 : (frame + 0.25) / frameRate;
        if (Math.abs(video.currentTime - time) >= 0.5 / frameRate) video.currentTime = time;
      }

      function scheduleSeek() {
        if (nearby && !document.hidden && !update) update = requestAnimationFrame(seekToScroll);
      }

      function showFrame() {
        if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) video.toggleAttribute('data-ready', true);
        scheduleSeek();
      }

      function showPoster() {
        delete video.dataset.ready;
      }

      function useNativeSource() {
        video.preload = 'metadata';
        video.src = src;
      }

      function onMediaError() {
        showPoster();
        if (!localSource) return;
        // Some media backends can decode an HTTP MP4 but reject its object URL.
        supportsBufferedFilm = false;
        URL.revokeObjectURL(localSource);
        localSource = undefined;
        useNativeSource();
      }

      async function loadFilm() {
        requested = true;
        if (!supportsBufferedFilm) {
          useNativeSource();
          return;
        }
        try {
          const response = await fetch(src, { signal: transfer.signal });
          if (!response.ok) return;
          const clip = await response.blob();
          if (transfer.signal.aborted) return;
          // One nearby fetch lets reverse and forward seeks read from the same
          // local buffer instead of canceling and reopening HTTP ranges.
          localSource = URL.createObjectURL(clip);
          video.preload = 'auto';
          video.src = localSource;
        } catch {
          // The poster is already visible if the clip is unavailable.
        }
      }

      const observer = new IntersectionObserver(([entry]) => {
        nearby = entry?.isIntersecting ?? false;
        if (!nearby) return;
        if (!requested) void loadFilm();
        scheduleSeek();
      }, { rootMargin: '280px 0px' });
      observer.observe(scene);

      window.addEventListener('scroll', scheduleSeek, { passive: true });
      window.addEventListener('resize', scheduleSeek);
      document.addEventListener('visibilitychange', scheduleSeek);
      video.addEventListener('loadedmetadata', scheduleSeek);
      video.addEventListener('seeked', showFrame);
      video.addEventListener('error', onMediaError);

      return () => {
        observer.disconnect();
        observer.takeRecords();
        transfer.abort();
        cancelAnimationFrame(update);
        window.removeEventListener('scroll', scheduleSeek);
        window.removeEventListener('resize', scheduleSeek);
        document.removeEventListener('visibilitychange', scheduleSeek);
        video.removeEventListener('loadedmetadata', scheduleSeek);
        video.removeEventListener('seeked', showFrame);
        video.removeEventListener('error', onMediaError);
        delete scene.dataset.current;
        showPoster();
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.preload = 'none';
          video.load();
        }
        if (localSource) URL.revokeObjectURL(localSource);
      };
    }

    const syncPreference = () => {
      disposeFilm?.();
      disposeFilm = preference.matches ? startFilm(video, scene) : undefined;
    };

    preference.addEventListener('change', syncPreference);
    syncPreference();
    return () => {
      preference.removeEventListener('change', syncPreference);
      disposeFilm?.();
    };
  }, [placement, src]);

  return <video ref={videoRef} className={placement === 'hero' ? 'scroll-film hero-film' : 'scroll-film'}
    preload="none" muted playsInline disablePictureInPicture tabIndex={-1} />;
}
