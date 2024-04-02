/* eslint-disable jsx-a11y/anchor-is-valid */
import {Route, Routes} from 'react-router-dom';
import Error404 from './components/Error404';
import ErrorsLayout from './ErrorsLayout';
import Error500 from './components/Error500';
import Error401 from './components/Error401';
import {FC} from 'react';

type Auth = {
  auth: string,
  profile?: any
}
const AuthError:FC<Auth> = ({auth, profile})=> {
  return (
    <Routes>
      <Route element={<ErrorsLayout />}>
        <Route path="500" element={<Error500 auth={auth} />} />
        <Route path="403" element={<Error500 auth={auth} />} />
        <Route path="401" element={<Error401 auth={auth} />} />
        <Route index element={<Error404  />} />
      </Route>
    </Routes>
  );
}

export default AuthError;
