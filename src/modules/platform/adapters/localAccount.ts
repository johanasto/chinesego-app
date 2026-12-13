import { err, type LearnerId } from '../../../shared';
import type { AuthPort, EntitlementsPort, SyncPort } from '../ports/account';

export const createLocalAuth = (learnerId: () => Promise<LearnerId>): AuthPort => ({
  currentLearner: learnerId,
});

export const noSync: SyncPort = { sync: async () => err('not_available') };

/** Todo está incluido mientras no haya planes de pago (principio II). */
export const everythingIncluded: EntitlementsPort = { has: () => true };
