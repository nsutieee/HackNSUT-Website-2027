import { ScrollFilm } from './ScrollFilm';

type Scene = 'clock' | 'build-bay' | 'observation' | 'corridor' | 'review-deck';

export function MissionVisual({ scene }: { readonly scene: Scene }) {
  const review = scene === 'review-deck';
  const source = `/mission/films/${review ? 'review-deck.v2' : scene}`;
  const journey = scene === 'build-bay';
  const firstFrame = journey ? '/mission/films/clock.webp' : review ? '/mission/films/review-deck.v1.webp' : undefined;
  const poster = <img src={`${source}.webp`} width={review ? 1024 : 1280} height={review ? 576 : 720} alt="" loading="lazy" decoding="async" />;

  return <div className="mission-visual" data-scene={scene} aria-hidden="true">
    {firstFrame ? <picture>
      <source media="(min-width: 901px) and (min-height: 600px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (scripting: enabled)" srcSet={firstFrame} />
      {poster}
    </picture> : poster}
    <ScrollFilm src={journey ? '/mission/films/mission-journey.v1.mp4' : `${source}.mp4`} placement={journey ? 'journey' : 'section'} />
  </div>;
}
