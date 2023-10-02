import React, { useState } from 'react';
import { Divider } from '@mui/material';
import { ContentPage } from '../../components/Content';
import Header from '../component/Header';
import Filter from './Filter';
import WithdrawalTable from './WithdrawalTable';
import Information from './Information';

const list = [
  {
    a: 'parisa',
    b: 'parisa',
    c: 'parisa',
    d: 'parisa',
    e: 'parisa',
  },
];

export default function Withdrawal() {
  const [open, setOpen] = useState();
  const page = () => {
    if (open) {
      return <Information setOpen={setOpen} />;
    }
    return (
      <ContentPage>
        <Header title="Withdrawal" />
        <Divider />
        <Filter />
        <WithdrawalTable list={list} setOpen={setOpen} />
      </ContentPage>
    );
  };
  return (
    page()
  );
}
