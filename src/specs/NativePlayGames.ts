import { TurboModule, TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  isAuthenticated(): Promise<boolean>;
  signIn(): Promise<boolean>;
}

/** Android only: null on iOS and in tests. */
export default TurboModuleRegistry.get<Spec>('PlayGames');
