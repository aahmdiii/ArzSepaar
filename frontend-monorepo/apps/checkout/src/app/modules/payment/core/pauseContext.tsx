import React, { createContext, ReactNode, useState } from 'react';

// define interface
interface IPauseContext {
  pause: boolean;
  setPause: React.Dispatch<React.SetStateAction<boolean>>;
}

const initPauseContext = {
  pause: false,
  setPause: () => Object,
};
// create context
const PauseContext = createContext<IPauseContext>(initPauseContext);

// create pause provider
const PauseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [pause, setPause] = useState<boolean>(false);

  return (
    <PauseContext.Provider value={{ pause, setPause }}>
      {children}
    </PauseContext.Provider>
  );
};

export { PauseProvider, PauseContext };
