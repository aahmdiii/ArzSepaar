/* eslint-disable jsx-a11y/anchor-is-valid */
import {Route, Routes} from 'react-router-dom';
import Error404 from './components/Error404';
import ErrorsLayout from './ErrorsLayout';
import Error500 from '@merchant/app/modules/errors/components/Error500';
import Error401 from '@merchant/app/modules/errors/components/Error401';

const AuthError = ()=> {
  return (
    <Routes>
      <Route element={<ErrorsLayout />}>
        <Route path="500" element={<Error500 />} />
        <Route path="403" element={<Error500 />} />
        <Route path="401" element={<Error401 />} />
        <Route index element={<Error404 />} />
      </Route>
    </Routes>
  );
}

export default AuthError;
