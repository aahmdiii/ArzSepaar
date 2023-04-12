import React, { createContext, useReducer } from 'react';

const initialState = { list: [], loading: false, error: false };

const reducer = (state, action) => {
  switch (action.type) {
    case 'setCurrencies':
      return { list: action.payload.list, loading: false, error: false };
    case 'request':
      return { ...state, loading: true, error: false };
    case 'reset':
      return initialState;
    case 'error':
      return { ...state, loading: false, error: action.payload.error };
    default:
      throw new Error();
  }
};

const initializer = (arg) => {
  throw ('CURRENCIES INITIALIZED.', arg);
};

export const CurrenciesContext = createContext(null);

export function CurrenciesProvider(props) {
  const { children } = props;
  const [data, dispatch] = useReducer(reducer, initialState, initializer);
  return (/* ToDo: this section should be further investigated */
    // eslint-disable-next-line
    <CurrenciesContext.Provider value={[data, dispatch]}>
      {children}
    </CurrenciesContext.Provider>
  );
}
