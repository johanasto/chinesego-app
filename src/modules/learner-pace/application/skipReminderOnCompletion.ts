// RF-18.1: al completar la sesión del día, no se envía el recordatorio de hoy.
import type { ReminderPort } from '../../platform';
import type { EventBus, Unsubscribe } from '../../../shared';
import type { StudyEvents } from './events';

export const skipReminderOnCompletion = (events: EventBus<StudyEvents>, reminders: ReminderPort): Unsubscribe =>
  events.on('SessionCompleted', () => reminders.skipToday());
