import React, { createContext, useReducer } from 'react';

const initialState = { user: {}, loading: false, error: false };

const reducer = (state, action) => {
  switch (action.type) {
    case 'setUser':
      return { user: action.payload.user, loading: false, error: false };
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
  throw ('USER INITIALIZED.', arg);
};

export const UserContext = createContext(null);

export function UserProvider(props) {
  const { children } = props;
  const [user, dispatch] = useReducer(reducer, initialState, initializer);
  return (/* ToDo: this section should be further investigated */
    // eslint-disable-next-line
    <UserContext.Provider value={[user, dispatch]}>
      {children}
    </UserContext.Provider>
  );
}
