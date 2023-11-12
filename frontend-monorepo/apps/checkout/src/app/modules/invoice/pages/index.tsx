import { Footer, MainContainer, ZionTab } from '@new-zion/theme-ui';
import { useTranslation } from 'react-i18next';
import Divider from '@mui/material/Divider';
import React, { useContext, useEffect, useState } from 'react';
import {
  initialInvoice,
  listTabsInvoice,
  TYPE_CURRENCIES,
} from '@checkout/app/modules/invoice/core/constant';
import OrderDetail from '@checkout/app/modules/invoice/core/components/OrderDetail';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { InvoiceMain } from '@checkout/app/modules/invoice/core/styled';
import CoinCardList from '@checkout/app/modules/invoice/core/components/CoinCardList';
import Search from '@checkout/app/modules/invoice/core/components/Search';
import { InvoiceHeader } from '@checkout/app/styled';
import { ZionMain } from '../core/styled';
import { useMutation } from '@tanstack/react-query';
import { invoiceApi } from '@checkout/app/modules/invoice/core/service';
import { useNavigate, useParams } from 'react-router-dom';
import {
  IInvoiceDto,
  PaymentInfoType,
  IShopCurrency,
} from '@checkout/app/modules/invoice/core/model';
import { PaymentContext } from '@checkout/core/context/Payment';

import _ from 'lodash';
import { toast } from 'react-toastify';
import SuccessIcon from '@new-zion/assets/svg/check-icon.svg';
import { LoadingContext } from '@checkout/core/context/Loading';

const Invoice = () => {
  // ------------------------- variables --------------------------------
  const { t } = useTranslation();
  const [url, setUrl] = useState<string>('');
  const { id } = useParams();
  const [invoice, setInvoice] = useState<IInvoiceDto>(initialInvoice);
  const navigate = useNavigate();
  const [currencies, setCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const [filterdCurrencies, setFilterdCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const { setLoading } = useContext(LoadingContext);
  // ------------------------- methods --------------------------------
  const { mutate: getInvoice } = useMutation(invoiceApi.getInvoicesById);
  const { mutate: payment } = useMutation(invoiceApi.generatePayment);
  const { setContext } = useContext(PaymentContext);
  const changeTab = (event: React.SyntheticEvent, newValue: string) => {
    let filterCurrencies = [];
    setUrl(newValue);
    if (newValue === TYPE_CURRENCIES.POPULAR) {
      filterCurrencies = invoice.shop_currencies.filter(
        (item) => item.currency_popular === 'True'
      );
    } else if (newValue === TYPE_CURRENCIES.STABLE) {
      filterCurrencies = invoice.shop_currencies.filter(
        (item) => item.currency_stable === 'True'
      );
    } else filterCurrencies = invoice.shop_currencies;
    setCurrencies(filterCurrencies);
    setFilterdCurrencies(filterCurrencies);
  };

  const onChangeSearch = (value: string) => {
    setCurrencies(() =>
      filterdCurrencies.filter((item) =>
        item.name.includes(value.toUpperCase())
      )
    );
  };

  const generatePayment = (currency: string) => {
    const data = { currency: currency };
    setLoading(true);
    if (id) {
      payment(
        { id, data },
        {
          onSuccess: ({ data }) => {
            const payment: PaymentInfoType = _.pick(data, [
              'address',
              'currency',
              'order_id',
              'order_description',
              'status',
              'coin_code',
              'network_name',
              'amount',
              'due_date',
            ]);
            payment.shop_name = invoice.shop_name;
            setContext(payment);
            setLoading(false);
            toast.success('mission accomplished', {
              icon: SuccessIcon,
            });
            setInterval(() => {
              navigate(`/payment/${data.id}`);
            }, 1000);
          },
          onError: () => {
            setLoading(false);
          },
        }
      );
    }
  };
  // ------------------------- useEffect --------------------------------
  useEffect(() => {
    setLoading(true);
    if (id)
      getInvoice(
        { id },
        {
          onSuccess: ({ data }) => {
            setInvoice(data);
            setLoading(false);
            setCurrencies(data.shop_currencies);
            setFilterdCurrencies(data.shop_currencies);
          },
          onError: () => {
            setLoading(false);
          },
        }
      );
  }, [id]);
  return (
    <ZionMain>
      <InvoiceHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          DB Zion
        </Typography>
      </InvoiceHeader>
      <Container sx={{ maxWidth: 'unset !important' }}>
        <InvoiceMain>
          <MainContainer>
            <OrderDetail shopName={invoice.shop_name} amount={invoice.amount} />
            <Stack padding={'20px'}>
              <Stack mb={'20px'}>
                <Typography variant={'largeBold'}>
                  Please select one of these payment methods
                </Typography>
              </Stack>
              <ZionTab
                listTabsItem={listTabsInvoice}
                callback={changeTab}
                value={url}
              />
              <Divider />
              <Stack my={'20px'}>
                <Search onWrite={onChangeSearch} />
                <CoinCardList
                  currencies={currencies}
                  onSelect={generatePayment}
                />
              </Stack>
            </Stack>
          </MainContainer>
        </InvoiceMain>
      </Container>
      <Footer />
    </ZionMain>
  );
};

export default Invoice;
