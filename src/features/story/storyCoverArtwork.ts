import type { StoryCover } from '../../content/stories/types';
import technologySmall from '../../assets/weekday08/story-technology-480.webp';
import technology from '../../assets/weekday08/story-technology-960.webp';
import natureSmall from '../../assets/weekday08/story-nature-480.webp';
import nature from '../../assets/weekday08/story-nature-960.webp';
import growthSmall from '../../assets/weekday08/story-growth-480.webp';
import growth from '../../assets/weekday08/story-growth-960.webp';
import societySmall from '../../assets/weekday08/story-society-480.webp';
import society from '../../assets/weekday08/story-society-960.webp';

export const storyCoverArtwork: Record<StoryCover, { small: string; large: string }> = {
  technology: { small: technologySmall, large: technology },
  nature: { small: natureSmall, large: nature },
  growth: { small: growthSmall, large: growth },
  society: { small: societySmall, large: society },
};
