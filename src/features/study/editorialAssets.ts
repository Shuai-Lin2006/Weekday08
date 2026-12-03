import coverPhoto from '../../assets/editorial/home-mist.jpg';
import forestPhoto from '../../assets/editorial/sunlight-trees.jpg';
import rainPhoto from '../../assets/editorial/rain-window.jpg';
import concretePhoto from '../../assets/editorial/obstacle-facade.jpg';
import botanicalPhoto from '../../assets/editorial/bloom-ready.jpg';
import stairsPhoto from '../../assets/editorial/progress-white-stairs.jpg';
import suspensionPhoto from '../../assets/editorial/solitude-fog.jpg';
import type { WordSense } from '../../data/lexicon/types';

export { coverPhoto };

// These are local art IDs. Word-to-art binding is edition data, never a scheduling input.
export const artwork = {
  forest: { photo: forestPhoto, particles: 'light' },
  glass: { photo: rainPhoto, particles: 'rain' },
  concrete: { photo: concretePhoto },
  botanical: { photo: botanicalPhoto },
  stairwell: { photo: stairsPhoto },
  ink: {},
  suspension: { photo: suspensionPhoto },
  monograph: {},
} as const;

export type ArtworkId = keyof typeof artwork;
export type ParticleMode = 'light' | 'rain';

export function editorialArt(sense: WordSense): ArtworkId | undefined {
  const ref = sense.visualRefs?.find(({ kind }) => kind === 'editorial');
  return ref && Object.hasOwn(artwork, ref.resourceId) ? (ref.resourceId as ArtworkId) : undefined;
}

export function artResource(id: ArtworkId) {
  return artwork[id] as { photo?: string; particles?: ParticleMode };
}
