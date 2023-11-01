import {Outlet, useLocation, useNavigate} from 'react-router-dom';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {listTabsItem} from '../core/constant';
import Divider from '@mui/material/Divider';
import React, {useEffect, useState} from 'react';
import TabHeader from '../core/component/TabHeader';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import Stack from '@mui/material/Stack';
import {requestApi} from '../core/service';
import {useMutation} from '@tanstack/react-query';

const RequestContainer = () => {
  // -------------- pagination conversion ------------
  const [pageCountConversion, setPageCountConversion] = useState<number>();
  const [pageConversion, setPageConversion] = useState(1);
  const {
    mutate: getConversion,
    data: conversion,
    isLoading: conversionLoading,
  } = useMutation(requestApi.useConversionApi);
  const handleChangePageConversion = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getConversion({limit, offset});
    setPageConversion(newPage);
  };

  // -------------- pagination withdrawal ------------
  const [pageCountWithdrawals, setPageCountWithdrawals] = useState<number>();
  const [pageWithdrawals, setPageWithdrawals] = useState(1);
  const {
    mutate: getWithdrawals,
    data: withdrawals,
    isLoading: withdrawalLoading,
  } = useMutation(requestApi.useWithdrawalApi);
  const handleChangePageWithdrawal = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getWithdrawals({limit, offset});
    setPageWithdrawals(newPage);
  };

  // ------------ pagination payments ----------

  const [pagePayment, setPagePayment] = useState(1);
  const [pageCountPayment, setPageCountPayment] = useState<number>();
  const {
    mutate: getPayments,
    data: payments,
    isLoading: paymentsLoading,
  } = useMutation(requestApi.usePayment);

  const handleChangePagePayment = (event: React.ChangeEvent<unknown>, newPage: number) => {
    const limit = 10;
    const offset = (newPage - 1) * limit;
    getPayments({limit, offset}, {
      onSuccess: () => {
        getPayments({limit, offset});
      }
    });
    setPagePayment(newPage);
  };

  // -------- request --------
  useEffect(() => {
    getWithdrawals({limit: 10, offset: 0}, {
      onSuccess: (data) => {
        if (data?.data) {
          setPageCountWithdrawals(Math.ceil(data?.data.count / 10));
        }
      }
    })
    getConversion({limit: 10, offset: 0}, {
      onSuccess: (data) => {
        if (data?.data) {
          setPageCountConversion(Math.ceil(data?.data.count / 10));
        }
      }
    })
    getPayments({limit: 10, offset: 0}, {
      onSuccess: (data) => {
        if (data?.data) {
          setPageCountPayment(Math.ceil(data?.data.count / 10));
        }
      }
    })
  }, []);

  const location = useLocation();
  const [url, setUrl] = useState<string>(location.pathname.split('/')[2]);
  const navigate = useNavigate();
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    setUrl(newValue);
    navigate(`/requests/${newValue}`);
  };

  const pagination = () => {
    if (url === 'conversions' && conversion?.data.count > 0 && !conversionLoading) {
      return (
        <Stack padding="10px">
          <Pagination
            count={pageCountConversion}
            page={pageConversion}
            shape="rounded"
            onChange={handleChangePageConversion}
            size="small"
          />
        </Stack>
      )
    } else if (url === 'withdrawals' && withdrawals?.data.count > 0 && !withdrawalLoading) {
      return (
        <Stack padding="10px">
          <Pagination
            count={pageCountWithdrawals}
            page={pageWithdrawals}
            shape="rounded"
            onChange={handleChangePageWithdrawal}
            size="small"
          />
        </Stack>
      )
    } else if (url === 'payments' && payments?.data.count > 0 && !paymentsLoading) {
      return (
        <Stack padding="10px">
          <Pagination
            count={pageCountPayment}
            page={pagePayment}
            shape="rounded"
            onChange={handleChangePagePayment}
            size="small"
          />
        </Stack>
      )
    } else return null;
  }
  return (
    <Box>
      <ZionBaseCard isLine={false} title="Requests">
        <TabHeader listItemTab={listTabsItem} val={url} callback={changeTab}/>
        <Divider/>
        <Outlet/>
      </ZionBaseCard>
      {pagination()}
    </Box>
  );
}

export default RequestContainer;
