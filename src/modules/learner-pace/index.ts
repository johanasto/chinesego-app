// API pública del módulo "learner-pace": ritmo, ajustes y sesión diaria.
export type { StudyEvents } from './application/events';
export {
  createOnboardingService,
  type OnboardingService,
  type PlacementQuestion,
  type WelcomeChoices,
} from './application/onboardingService';
export { skipReminderOnCompletion } from './application/skipReminderOnCompletion';
export {
  normalizeTime,
  PLACEMENT_SIZE,
  validatePlan,
  type PlanError,
  type ReminderDecision,
  type StudyPlan,
} from './domain/onboarding';
export type { Learner } from './domain/learner';
export { createPaceService, type PaceOption, type PacePlan, type PaceService } from './application/paceService';
export {
  createSettingsService,
  type SettingsError,
  type SettingsPatch,
  type SettingsService,
} from './application/settingsService';
export { createItemQuery, type ItemDetail, type ItemQuery } from './application/itemQuery';
export type { ChoiceOption, ExerciseView } from './application/exerciseView';
export {
  createStudyService,
  type AnswerError,
  type SessionExercise,
  type StudyDeps,
  type StudyService,
} from './application/studyService';
export type { Activity, ActivityKind, ExerciseType } from './domain/composeSession';
export { ITEMS_TO_FINISH, PACES, type FinishEstimate, type Pace, type PaceName } from './domain/pace';
export { currentActivity, type StudySession } from './domain/session';
export { DEFAULT_SETTINGS, parseSettings, type PinyinMode, type Settings, type ThemeSetting } from './domain/settings';
export type { LearnerRepository, SessionRepository, SettingsRepository } from './ports/repositories';
export { ExercisePanel, RATING_LABELS, RatingButtons } from './ui/exercises';
export { formatLongDate } from './ui/formatDate';
export { PACE_LABELS, PacePicker } from './ui/PacePicker';
export { PlacementTest, PlanForm } from './ui/welcome';
