/* eslint-disable jsx-a11y/anchor-is-valid */
import { Route, Routes } from 'react-router-dom';
import { FC } from 'react';
import Error404 from './components/Error404';
import Error403 from './components/Error403';
import ErrorsLayout from './ErrorsLayout';

const ErrorsPage:FC = ()=> {
  return (
    <Routes>
      <Route element={<ErrorsLayout />}>
        <Route path="404" element={<Error404 />} />
        <Route path="403" element={<Error403 />} />
        <Route index element={<Error404 />} />
      </Route>
    </Routes>
  );
}

export default ErrorsPage;
