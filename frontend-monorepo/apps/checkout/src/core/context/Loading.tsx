import React, { useState, createContext, useContext, ReactNode } from 'react';

// define interface
interface ILoadingContext {
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const initLoadingContext = {
  loading: false,
  setLoading: () => {},
};
// create context
const LoadingContext = createContext<ILoadingContext>(initLoadingContext);

// create loading provider
const LoadingProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState<boolean>(false);

  return (
    <LoadingContext.Provider value={{ loading, setLoading }}>
      {children}
    </LoadingContext.Provider>
  );
};

export { LoadingProvider, LoadingContext };
