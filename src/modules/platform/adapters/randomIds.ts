import { randomUUID } from 'expo-crypto';

import type { IdPort } from '../ports/clock';

export const randomIds: IdPort = { newId: () => randomUUID() };
