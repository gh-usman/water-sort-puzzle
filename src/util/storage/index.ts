import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage } from 'zustand/middleware';

export * from './storageKeys';

/** Zustand persist adapter backed by AsyncStorage (fully offline). */
export const zustandStorage = createJSONStorage(() => AsyncStorage);
