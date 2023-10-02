import React, { useState } from 'react';
import {
  Divider,
} from '@mui/material';
import { ContentPage } from '../../components/Content';
import Filter from './Filter';
import UserTable from './UserTable';
import UserDetails from './UserDetails';
import Header from '../component/Header';

const list = [
  {
    a: 'parisa',
    b: 'parisa',
    c: 'parisa',
    d: 'parisa',
    e: 'parisa',
  },
];

export default function Users() {
  const [open, setOpen] = useState(false);
  const page = () => {
    if (open) {
      return <UserDetails setOpen={setOpen} />;
    }
    return (
      <ContentPage>
        <Header title="shops" />
        <Divider />
        <Filter />
        <UserTable setOpen={setOpen} list={list} />
      </ContentPage>
    );
  };
  return (
    page()
  );
}
