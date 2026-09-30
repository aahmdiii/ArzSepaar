import {Route, Routes} from 'react-router-dom';
import {FC} from 'react';
import { Error500, ErrorsLayout, Error401, Error404 } from '@new-arzsepaar/theme-ui';
import Error403 from '@merchant/app/modules/auth-error/components/Error403';


type Auth = {
  auth: string,
  profile?: any
}
const AuthError:FC<Auth> = ({auth})=> {
  return (
    <Routes>
      <Route element={<ErrorsLayout />}>
        <Route path="500" element={<Error500 auth={auth} />} />
        <Route path="403" element={<Error403 auth={auth} />} />
        <Route path="401" element={<Error401 auth={auth} />} />
        <Route index element={<Error404  />} />
      </Route>
    </Routes>
  );
}

export default AuthError;
