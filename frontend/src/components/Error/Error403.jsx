import React from 'react';
import { useParams } from 'react-router-dom';
import NotFound from '../../pages/NotFound';

export default function Error403() {
  const { id } = useParams();
  console.log(id, 'params');
  return (
    <NotFound statusError={id} messageError="Please Login" />
  );
}
