import React from 'react';
import NotFound from '../../pages/NotFound';

export default function Error403() {
  return (
    <NotFound statusError={403} messageError="Please Login" />
  );
}
