import React, { createContext, useContext } from 'react';

const GameplayPauseContext = createContext<React.MutableRefObject<boolean>>({
  current: false,
});

export const GameplayPauseProvider = GameplayPauseContext.Provider;

export function useGameplayPausedRef(): React.MutableRefObject<boolean> {
  return useContext(GameplayPauseContext);
}
