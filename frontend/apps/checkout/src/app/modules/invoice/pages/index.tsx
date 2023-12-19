import { Footer, MainContainer, ZionTab } from '@new-zion/theme-ui';
import Divider from '@mui/material/Divider';
import React, { useEffect, useState } from 'react';
import {
  footerText,
  initialInvoice,
  listTabsInvoice,
  TYPE_CURRENCIES,
} from '@checkout/core/constant';
import OrderDetail from '@checkout/core/components/OrderDetail';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { InvoiceContainer, InvoiceMain } from '@checkout/core/style';
import CoinCardList from '@checkout/core/components/CoinCardList';
import Search from '@checkout/core/components/Search';
import { InvoiceHeader } from '@checkout/app/styled';
import { IInvoice, IShopCurrency } from '@checkout/core/models';
import useApiHook from '@checkout/app/modules/invoice/core/useApiHook';

const Invoice = () => {
  // ------------------------- variables --------------------------------
  const [url, setUrl] = useState<string>(TYPE_CURRENCIES.POPULAR);
  const [invoice, setInvoice] = useState<IInvoice>(initialInvoice);
  const [currencies, setCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const { changeTab, onChangeSearch, generatePayment } = useApiHook({
    setUrl,
    setCurrencies,
    invoice,
    setInvoice,
  });

  return (
    <InvoiceContainer>
      <InvoiceHeader>
        <Typography variant={'xxLargeMedium'} sx={{ fontWeight: 600 }}>
          DB Zion
        </Typography>
      </InvoiceHeader>
      <Container sx={{ maxWidth: 'unset !important' }}>
        <InvoiceMain>
          <MainContainer>
            <OrderDetail
              shopName={invoice.shop_name}
              amount={invoice.amount}
              currency={invoice.currency}
            />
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
      <Footer footerText={footerText} />
    </InvoiceContainer>
  );
};

export default Invoice;
