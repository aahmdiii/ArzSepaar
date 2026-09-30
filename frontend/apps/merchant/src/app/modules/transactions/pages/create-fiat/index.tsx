import React, { FC, useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import { useTranslation } from 'react-i18next';
import { ContentPage } from './core/styled';
import { Back, ArzSepaarCheckbox, ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useMutation } from '@tanstack/react-query';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import Divider from '@mui/material/Divider';
import { setFormattedCurrencyLabel } from 'libs/utils';
import { fiatService } from '@merchant/app/modules/transactions/pages/create-fiat/core/service';

const CreateFiat: FC = () => {
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const [currencyList, setCurrencyList] = useState([]);
  const [countryList, setCountryList] = useState([]);
  const [stateCountry, setStateCountry] = useState<any[]>([]);
  const [fiatField, setFiatField] = useState({
    amount: '',
    order_id: '',
    order_description: '',
    currency: '',
    country: '',
    state: null,
    fixed_rate: false,
    fee_paid_by_user: false,
    commission_paid_by_user: false,
  });
  const { t } = useTranslation();
  const { mutate: getCurrenciesList } = useMutation(
    fiatService.useGetCurrenciesShop
  );
  const { mutate: getCountryList } = useMutation(
    fiatService.useGetCountry
  );
  const { mutate: generateInvoice, isLoading: isLoadingGenerate } = useMutation(
    fiatService.useGenerateInvoice
  );
  useEffect(() => {
    getCurrenciesList(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          const selectList: any = setFormattedCurrencyLabel(data.results.filter((item:any) => item.fiat && item.convertable) , "name")
          setCurrencyList(selectList);
          setFiatField((prevFiatField) => ({
            ...prevFiatField,
            currency: selectList[0]?.value,
          }));
        },
      }
    );
    getCountryList(
      { id: currentShop?.id },
      {
        onSuccess: ({ data }) => {
          const countryList  = data.results.map((item: any) => {
            if(item.code === "US") {
              item.states.map((item:any) => {
                setStateCountry((prevState) => ([
                  ...prevState,
                  {
                    value: item.code,
                    label: item.name,
                  },
                ]));
              })
            }
            return {
              value: item.code,
              label: item.name,
            }
          })
          setCountryList(countryList);
          setFiatField((prevFiatField) => ({
            ...prevFiatField,
            country: countryList[0]?.value,
          }));
        },
      }
    );
  }, []);

  useEffect(() => {
    if (fiatField.country !== "US") {
      setFiatField({ ...fiatField, state: null })
    } else  {
      setFiatField({ ...fiatField, state: stateCountry[0].value })
    }
  }, [fiatField.country]);

  const updateCreateFiatField = (field: string, value: string | boolean) => {
    if ((field === 'fee_paid_by_user' || field === 'commission_paid_by_user') && typeof value === 'boolean') {
      setFiatField({ ...fiatField, [field]: value, fixed_rate: value });
    } else {
      setFiatField({ ...fiatField, [field]: value });
    }
  };
  const createInvoice = () => {
    if (fiatField.country !== "US") setFiatField({ ...fiatField, state: null })
    generateInvoice(
      { id: currentShop?.id, payload: fiatField },
      {
        onSuccess: ({ data }) => {
          toast.success('New Fiat link has successfully been created');
          navigate('/transactions/fiat');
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
            {t('Create new fiat')}
          </Typography>
          <Typography variant="largeBold" mt="30px">
            {t('global.chooseCryptocurrency')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <ArzSepaarSelect
              value={fiatField.currency}
              options={currencyList}
              callback={(event) =>
                updateCreateFiatField('currency', event as string)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="30px">
            {t('Choose country')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <ArzSepaarSelect
              value={fiatField.country}
              options={countryList}
              callback={(event) =>
                updateCreateFiatField('country', event as string)
              }
            />
          </Box>
          {fiatField.country === 'US' && (
            <>
              <Typography variant="largeBold" mt="30px">
                {t('Choose your state')}
              </Typography>
              <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
                <ArzSepaarSelect
                  value={fiatField.state as any}
                  options={stateCountry}
                  callback={(event) =>
                    updateCreateFiatField('state', event as string)
                  }
                />
              </Box>
            </>
          )}
          <Typography variant="largeBold" mt="20px">
            {t('global.amount')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <TextField
              placeholder="0.000000"
              value={fiatField.amount}
              onChange={(e) =>
                updateCreateFiatField('amount', e.target.value)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="20px">
            {t('global.orderId')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <TextField
              placeholder={t('global.orderId')}
              value={fiatField.order_id}
              onChange={(e) =>
                updateCreateFiatField('order_id', e.target.value)
              }
            />
          </Box>
          <Typography variant="largeBold" mt="20px">
            {t('global.orderDescription')}
          </Typography>
          <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
            <Box display="flex" alignItems="center" minWidth="100%">
              <TextField
                variant="outlined"
                placeholder={t(
                  'invoiceTools.createInvoice.placeholderDescription'
                )}
                multiline
                value={fiatField.order_description}
                onChange={(e) =>
                  updateCreateFiatField('order_description', e.target.value)
                }
                rows={5}
              />
            </Box>
          </Box>
          <Box mt="20px" display="flex" alignItems="center">
            <Typography variant="largeBold">
              {t('invoiceTools.createInvoice.rateTitle')}
            </Typography>
          </Box>
          <Box display="flex" flexDirection="column" mt="10px">
            <Box display="flex" alignItems="center">
              <ArzSepaarCheckbox
                variant="filled"
                callback={(isCheck) =>
                  updateCreateFiatField('fixed_rate', isCheck)
                }
                isChecked={fiatField.fixed_rate}
                label={t('global.fixRate')}
              />
            </Box>
            <ArzSepaarCheckbox
              variant="filled"
              callback={(isCheck) =>
                updateCreateFiatField('fee_paid_by_user', isCheck)
              }
              isChecked={fiatField.fee_paid_by_user}
              label={t('global.feePaidUser')}
            />
            <ArzSepaarCheckbox
              variant="filled"
              callback={(isCheck) =>
                updateCreateFiatField('commission_paid_by_user', isCheck)
              }
              isChecked={fiatField.commission_paid_by_user}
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
              ) : t('global.create')}
              &nbsp;
            </Button>
            <Button
              variant="text"
              type="button"
              onClick={() => navigate('/transactions/fiat')}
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

export default CreateFiat;
