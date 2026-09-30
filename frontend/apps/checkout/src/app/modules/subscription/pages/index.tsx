import { Footer, MainContainer, ArzSepaarTab } from '@new-arzsepaar/theme-ui';
import Divider from '@mui/material/Divider';
import React, { useState } from 'react';
import {
  footerText,
  initialInvoice,
  listTabsInvoice,
} from '@checkout/core/constant';
import OrderDetail from '@checkout/core/components/OrderDetail';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { InvoiceContainer, InvoiceMain } from '@checkout/core/style';
import CoinCardList from '@checkout/core/components/CoinCardList';
import Search from '@checkout/core/components/Search';
import { InvoiceHeader } from '@checkout/app/styled';
import logo from '@new-arzsepaar/assets/png/logo.png';
import { IInvoice, IShopCurrency } from '@checkout/core/models';
import useApiHook from '../core/useApiHook';

const Subscription = () => {
  // ------------------------- variables --------------------------------
  const [url, setUrl] = useState<string>('popular');
  const [subscription, setSubscription] = useState<IInvoice>(initialInvoice);
  const [currencies, setCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const { changeTab, onChangeSearch, generatePayment } = useApiHook({
    setUrl,
    subscription,
    setSubscription,
    setCurrencies,
  });
  return (
    <InvoiceContainer>
      <InvoiceHeader>
        <img src={logo} alt="ArzSepaar" style={{ height: 36, width: 'auto' }} />
      </InvoiceHeader>
      <Container sx={{ maxWidth: 'unset !important' }}>
        <InvoiceMain>
          <MainContainer>
            <OrderDetail
              shopName={subscription.shop_name}
              amount={subscription.amount}
              currency={subscription.currency}
            />
            <Stack padding={'20px'}>
              <Stack mb={'20px'}>
                <Typography variant={'largeBold'}>
                  Please select one of these payment methods
                </Typography>
              </Stack>
              <ArzSepaarTab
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
      <Footer footerText={footerText} />
    </InvoiceContainer>
  );
};

export default Subscription;
