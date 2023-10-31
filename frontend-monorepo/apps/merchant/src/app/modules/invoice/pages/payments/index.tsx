import React, { FC, useContext, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ContentPage } from '../../core/style';
import { ZionCheckbox, ZionSelect } from '@new-zion/theme-ui';
import { useNavigate } from 'react-router-dom';
import { payment } from '@merchant/app/modules/invoice/pages/payments/core/service';
import { Shop } from '@merchant/app/routing/PrivateRoutes';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';

const Payments: FC = () => {
  const navigate = useNavigate();
  const shopInfo = useContext(Shop);
  const [currencyList, setCurrencyList] = useState([]);
  const [invoiceField, setInvoiceField] = useState({
    amount: '',
    orderId: '',
    orderDescription: '',
    selectCurrency: '',
    fixRate: false,
    paidByUser: false,
    commissionPay: false,
  });
  const { t } = useTranslation();
  const { mutate: getCurrenciesList } = useMutation(
    payment.useGetCurrenciesShop
  );
  const { mutate: generateInvoice } = useMutation(payment.useGenerateInvoice);
  useEffect(() => {
    // @ts-ignore
    getCurrenciesList(
      { id: shopInfo.id },
      {
        onSuccess: ({ data }) => {
          const selectList: any = [];
          data.results.map((item: any) => {
            selectList.push({
              label: item.currency_name,
              value: item.currency_name,
            });
          });
          setCurrencyList(selectList);
          setInvoiceField({
            ...invoiceField,
            selectCurrency: selectList[0].value,
          });
        },
      }
    );
  }, []);

  const updateCreateInvoiceField = (field: string, value: string | boolean) => {
    if (field === 'paidByUser' && typeof value === 'boolean') {
      setInvoiceField({ ...invoiceField, [field]: value, fixRate: value });
    } else {
      setInvoiceField({ ...invoiceField, [field]: value });
    }
  };
  const createInvoice = () => {
    // @ts-ignore
    generateInvoice(
      { id: shopInfo.id, payload: invoiceField },
      {
        onSuccess: () => {
          toast.success('Success create invoice link');
          navigate('/invoice-tools/invoice');
        },
      }
    );
  };

  return (
    <ContentPage mt={2}>
      <Box padding="20px" display="flex" flexDirection="column">
        <Typography variant="xLarge" mb="10px">
          {t('invoiceTools.createInvoice.newInvoice')}
        </Typography>
        <Typography
          variant="smallMedium"
          width="80%"
          sx={{ lineHeight: '25px' }}
        >
          {t('invoiceTools.createInvoice.newInvoiceLinkDescribe')}
          <Typography variant="smallMediumSemiBold" color="primary.main">
            &nbsp;
            {t('invoiceTools.createInvoice.newInvoiceLinkDescribeQuestion')}
          </Typography>
        </Typography>
        <Typography variant="largeBold" mt="30px">
          {t('global.chooseCryptocurrency')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <ZionSelect
            value={invoiceField.selectCurrency}
            options={currencyList}
            callback={(event) =>
              updateCreateInvoiceField('selectCurrency', event)
            }
          />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('global.amount')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField
            placeholder="123"
            value={invoiceField.amount}
            onChange={(e) => updateCreateInvoiceField('amount', e.target.value)}
          />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('global.orderId')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField
            placeholder="123"
            value={invoiceField.orderId}
            onChange={(e) =>
              updateCreateInvoiceField('orderId', e.target.value)
            }
          />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('invoiceTools.createInvoice.orderDescription')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <Box display="flex" alignItems="center" minWidth="100%">
            <TextField
              variant="outlined"
              placeholder={t(
                'invoiceTools.createInvoice.placeholderDescription'
              )}
              multiline
              value={invoiceField.orderDescription}
              onChange={(e) =>
                updateCreateInvoiceField('orderDescription', e.target.value)
              }
              rows={5}
            />
          </Box>
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('invoiceTools.createInvoice.rateTitle')}
        </Typography>
        <Box display="flex" flexDirection="column" mt="10px">
          <ZionCheckbox
            variant="filled"
            callback={(isCheck) => updateCreateInvoiceField('fixRate', isCheck)}
            isChecked={invoiceField.fixRate}
            label={t('global.fixRate')}
          />
          <ZionCheckbox
            variant="filled"
            callback={(isCheck) =>
              updateCreateInvoiceField('paidByUser', isCheck)
            }
            isChecked={invoiceField.paidByUser}
            label={t('global.feePaidUser')}
          />
          <ZionCheckbox
            variant="filled"
            callback={(isCheck) =>
              updateCreateInvoiceField('commissionPay', isCheck)
            }
            isChecked={invoiceField.commissionPay}
            label={t('global.commissionPaidUser')}
          />
        </Box>
        <Box display="flex" gap={1}>
          <Button
            variant="contained"
            sx={{ color: 'white' }}
            onClick={createInvoice}
          >
            {t('invoiceTools.createInvoiceLink')}
          </Button>
          <Button
            variant="text"
            type="button"
            onClick={() => navigate('/invoice-tools/invoice')}
          >
            <Typography variant="smallMedium">{t('global.cancel')}</Typography>
          </Button>
        </Box>
      </Box>
    </ContentPage>
  );
};

export default Payments;
