import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { ContentPage } from '../../core/style';
import { Back, ArzSepaarCheckbox, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import { useNavigate } from 'react-router-dom';
import { payment } from '@merchant/app/modules/payment-tools/pages/payments/core/service';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Divider from '@mui/material/Divider';
import { setFormattedCurrencyLabel } from 'libs/utils';
const Payments: FC = () => {
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const [currencyList, setCurrencyList] = useState([]);
  const [invoiceField, setInvoiceField] = useState({
    amount: '',
    order_id: '',
    success_url: '',
    order_description: '',
    currency: '',
    fixed_rate: false,
    fee_paid_by_user: false,
    commission_paid_by_user: false,
  });
  const { t } = useTranslation();
  const { mutate: getCurrenciesList } = useMutation(
    payment.useGetCurrenciesShop
  );
  const { mutate: generateInvoice, isLoading: isLoadingGenerate } = useMutation(
    payment.useGenerateInvoice
  );
  useEffect(() => {
    getCurrenciesList(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          const selectList: any = setFormattedCurrencyLabel(data.results , "name")
          setCurrencyList(selectList);
          setInvoiceField({
            ...invoiceField,
            currency: selectList[0].value,
          });
        },
      }
    );
  }, []);

  const updateCreateInvoiceField = (field: string, value: string | boolean) => {
    if ((field === 'fee_paid_by_user' || field === 'commission_paid_by_user') && typeof value === 'boolean') {
      setInvoiceField({ ...invoiceField, [field]: value, fixed_rate: value });
    } else {
      setInvoiceField({ ...invoiceField, [field]: value });
    }
  };
  const createInvoice = () => {
    generateInvoice(
      { id: currentShop?.id, payload: invoiceField },
      {
        onSuccess: ({ data }) => {
          toast.success('New payment-tools link has successfully been created');
          navigate('/payment-tools');
        },
      }
    );
  };

  return (
    <Box marginTop="24px" marginBottom="40px">
      <Back link={-1} />
      <Divider />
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
            <ArzSepaarSelect
              value={invoiceField.currency}
              options={currencyList}
              callback={(event) =>
                updateCreateInvoiceField('currency', event as string)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="20px">
            {t('global.amount')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <TextField
              placeholder="0.000000"
              value={invoiceField.amount}
              onChange={(e) =>
                updateCreateInvoiceField('amount', e.target.value)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="20px">
            {t('invoiceTools.orderId')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <TextField
              placeholder={t('global.orderId')}
              value={invoiceField.order_id}
              onChange={(e) =>
                updateCreateInvoiceField('order_id', e.target.value)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="20px">
            {t('Success redirect (optional)')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <TextField
              placeholder={t('success redirect')}
              value={invoiceField.success_url}
              onChange={(e) =>
                updateCreateInvoiceField('success_url', e.target.value)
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
                value={invoiceField.order_description}
                onChange={(e) =>
                  updateCreateInvoiceField('order_description', e.target.value)
                }
                rows={5}
              />
            </Box>
          </Box>
          <Box mt="20px" display="flex" alignItems="center">
            <Typography variant="largeBold">
              {t('invoiceTools.createInvoice.rateTitle')}
            </Typography>
            {/* <Tooltip */}
            {/*  title={*/}
            {/*    <Typography*/}
            {/*      variant="xxSmallMedium"*/}
            {/*      color={(theme) =>*/}
            {/*        (theme.palette.tertiary as ArzSepaarColor)['main']*/}
            {/*      }*/}
            {/*    >*/}
            {/*      Lorem ipsum dolor sit amet, consectetur adipiscing elit.*/}
            {/*    </Typography>*/}
            {/*  }*/}
            {/*  arrow*/}
            {/* > */}
            {/*  <SvgIcon*/}
            {/*    sx={{ width: '18px', height: '18px', marginLeft: '5px' }}*/}
            {/*  >*/}
            {/*    <Question />*/}
            {/*  </SvgIcon>*/}
            {/* </Tooltip> */}
          </Box>
          <Box display="flex" flexDirection="column" mt="10px">
            <Box display="flex" alignItems="center">
              <ArzSepaarCheckbox
                variant="filled"
                callback={(isCheck) =>
                  updateCreateInvoiceField('fixed_rate', isCheck)
                }
                isChecked={invoiceField.fixed_rate}
                label={t('global.fixRate')}
              />
            </Box>
            <ArzSepaarCheckbox
              variant="filled"
              callback={(isCheck) =>
                updateCreateInvoiceField('fee_paid_by_user', isCheck)
              }
              isChecked={invoiceField.fee_paid_by_user}
              label={t('global.feePaidUser')}
            />
            <ArzSepaarCheckbox
              variant="filled"
              callback={(isCheck) =>
                updateCreateInvoiceField('commission_paid_by_user', isCheck)
              }
              isChecked={invoiceField.commission_paid_by_user}
              label={t('global.commissionPaidUser')}
            />
          </Box>
          <Box display="flex" gap={1}>
            <Button
              variant="contained"
              sx={{ color: 'white' }}
              onClick={createInvoice}
              disabled={isLoadingGenerate}
            >
              {isLoadingGenerate ? (
                <CircularProgress size={20} color="inherit" />
              ) : t('invoiceTools.createInvoiceLink')}
              &nbsp;
            </Button>
            <Button
              variant="text"
              type="button"
              onClick={() => navigate('/payment-tools')}
            >
              <Typography variant="smallMedium">
                {t('global.cancel')}
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
};

export default Payments;
