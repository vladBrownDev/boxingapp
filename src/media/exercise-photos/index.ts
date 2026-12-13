// Photos from Free Exercise DB (github.com/yuhonas/free-exercise-db, Unlicense),
// resized to 640px wide. Keyed by exercise id; shown on the exercise's guide page.
import { ImageSourcePropType } from 'react-native';

export const EXERCISE_PHOTOS: Record<string, ImageSourcePropType[]> = {
  armCircles: [require('./armCircles-0.jpg'), require('./armCircles-1.jpg')],
  childsPose: [require('./childsPose-0.jpg'), require('./childsPose-1.jpg')],
  jumpRope: [require('./jumpRope-0.jpg'), require('./jumpRope-1.jpg')],
  jumpSquats: [require('./jumpSquats-0.jpg'), require('./jumpSquats-1.jpg')],
  mountainClimbers: [require('./mountainClimbers-0.jpg'), require('./mountainClimbers-1.jpg')],
  plank: [require('./plank-0.jpg'), require('./plank-1.jpg')],
  powerPushUps: [require('./powerPushUps-0.jpg'), require('./powerPushUps-1.jpg')],
  pushUps: [require('./pushUps-0.jpg'), require('./pushUps-1.jpg')],
  russianTwists: [require('./russianTwists-0.jpg'), require('./russianTwists-1.jpg')],
  shoulderStretch: [require('./shoulderStretch-0.jpg'), require('./shoulderStretch-1.jpg')],
  sitUps: [require('./sitUps-0.jpg'), require('./sitUps-1.jpg')],
  squats: [require('./squats-0.jpg'), require('./squats-1.jpg')],
  tricepStretch: [require('./tricepStretch-0.jpg'), require('./tricepStretch-1.jpg')],
};
