import portrait400 from '../assets/profile/rajeev-kumar-400.webp';
import portrait596 from '../assets/profile/rajeev-kumar-596.webp';

/**
 * Portrait crops generated from the original photo with:
 *   npm run assets:brand -- --portrait "path/to/photo.jpg"
 * That command overwrites the files imported above and refreshes the
 * social-sharing image, so no code changes are needed to swap the photo.
 */
export const portrait = {
  alt: 'Rajeev Kumar, smiling slightly, in a pale lavender shirt',
  small: portrait400,
  large: portrait596,
  width: 596,
  height: 745,
} as const;
