import { hapticService } from './hapticService';
import { soundService } from './soundService';

/** One place that decides which sound and vibration go with each game moment. */
export const feedback = {
  click: () => {
    soundService.play('click');
    hapticService.trigger('selection');
  },
  select: () => {
    soundService.play('select');
    hapticService.trigger('selection');
  },
  pour: () => {
    soundService.play('pour');
    hapticService.trigger('impactLight');
  },
  invalid: () => {
    soundService.play('error');
    hapticService.trigger('notificationError');
  },
  tubeComplete: () => {
    soundService.play('complete');
    hapticService.trigger('impactMedium');
  },
  win: () => {
    soundService.play('win');
    hapticService.trigger('notificationSuccess');
  },
};
