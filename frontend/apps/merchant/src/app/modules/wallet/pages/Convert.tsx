import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';
import { MainContainer } from '@new-arzsepaar/theme-ui';
import ArrowLeftIcon from '@new-arzsepaar/assets/svg/arrow-left.svg';
import { ArzSepaarColor } from '@mui/material/styles/createPalette';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArzSepaarSelect } from '@new-arzsepaar/theme-ui';
import TextField from '@mui/material/TextField';
import { useMutation } from '@tanstack/react-query';
import { walletApi } from '@merchant/app/modules/wallet/core/services';
import { toast } from 'react-toastify';
import { IAvailableCoin, IConversionData, IOptionItem } from '../core/model';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { getFormattedConvertibleCurrencies, getFormattedCurrencyLabel ,calculateTotalFeeInUSD ,calculateFeeInDestinationCurrency,calculatedReceivedAmount} from 'libs/utils';

const Convert = () => {
  const navigate = useNavigate();
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const [currencyList, setCurrencyList] = useState<IOptionItem[]>([]);
  const [availableCoin, setAvailableCoin] = useState<IAvailableCoin>({
    balance: 0,
    currency_name: '',
  });
  const [priceAvailable, setPriceAvailable] = useState<number>();
  const [networkFeeUSD, setNetworkFeeUSD] = useState<number>();
  const [networkFeeDestinationCurrency, setNetworkFeeDestinationCurrency] = useState<number>();
  const [{ receivedAmount, receivedAmountUSD }, setReceivedAmount] = useState({
    receivedAmount: 0,
    receivedAmountUSD: 0,
  });

  const { mutate: postGenerateConversion, isLoading: generateLoading } =
    useMutation(walletApi.postConvert);
  const { mutate: getBalance, data: balance } = useMutation(
    walletApi.useGetBalanceAvailable
  );
  const { mutate: getCurrencies } = useMutation(walletApi.useGetCurrencies);

  const [conversionData, setConversionData] = useState<IConversionData>({
    amount: 0,
    destination_currency: { name: '', price: '', fee: '' },
    currency: { name: '', fee: 0, price: 0 },
  });
  const generateConversion = () => {
    postGenerateConversion(
      {
        id: currentShop?.id,
        body: {
          destination_currency: conversionData.destination_currency.name,
          amount: conversionData.amount,
          currency: conversionData.currency.name,
        },
      },
      {
        onSuccess: ({ data }) => {
          setTimeout(() => {
            toast.success('Your conversion has been sent');
            navigate('/wallet');
          }, 100);
        },
      }
    );
  };

  useEffect(() => {
    if (currentShop) {
      getBalance({ id: currentShop.id });
      getCurrencies(
        { id: currentShop.id },
        {
          onSuccess: ({ data }) => {
            const convertibleCurrencies : IOptionItem[]= getFormattedConvertibleCurrencies(data.results , "")
            setCurrencyList(convertibleCurrencies);
            setConversionData((prevDate) => ({
              ...prevDate,
              currency: data?.results[0],
              data: data?.results[0],
              destination_currency: data?.results[0],
            }));
          },
        }
      );
    }
  }, []);

  function ValidatePrice (value: number) {
    if (value > 0) {
      return value;
    }
    return 0;
  }

  const conversionDataChange = (name: string, value: string | number) => {
    setConversionData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    setNetworkFeeUSD(calculateTotalFeeInUSD(conversionData));
    setNetworkFeeDestinationCurrency(calculateFeeInDestinationCurrency(conversionData));
    setReceivedAmount(calculatedReceivedAmount(conversionData));
    const dataBalance = balance?.data.filter((item: IAvailableCoin) => {
      if (item.currency_name === conversionData.currency.name) {
        return item;
      }
      return false;
    });
    if (dataBalance) {
      setPriceAvailable(
        ValidatePrice(dataBalance[0]?.balance) * conversionData.currency.price
      );
      setAvailableCoin(dataBalance[0]);
    }
  }, [conversionData]);


  return (
    <Box mb={4}>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button
          variant="text"
          sx={{ p: 0 }}
          onClick={() => navigate('/wallet')}
        >
          <Typography
            variant="mediumSemiBold"
            color="black"
            display="flex"
            alignItems="center"
          >
            <ArrowLeftIcon />
            {t('global.back')}
          </Typography>
        </Button>
      </Box>
      <Divider sx={{ mb: 3 }} />
      <MainContainer>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography
              variant="xLarge"
              color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            >
              {t('wallet.convert.balanceConvert')}
            </Typography>
            <Typography
              sx={{ mt: 1, opacity: '0.6' }}
              variant="smallMedium"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
            >
              {t('wallet.convert.sellCryptocurrencies')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
              >
                {t('wallet.convert.chooseCryptocurrencyForSale')}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
              >
                {currencyList ? (
                  <ArzSepaarSelect
                    options={currencyList}
                    value={conversionData.currency}
                    callback={(selectedCurrency) =>
                      conversionDataChange('currency', selectedCurrency)
                    }
                  />
                ) : (
                  <Skeleton
                    variant="rounded"
                    animation="wave"
                    height={35}
                    sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
                  />
                )}
              </Box>
              {conversionData.currency.name ? (
                <Typography
                  variant="xxSmallMedium"
                  color={(theme) =>
                    (theme.palette.primary as ArzSepaarColor)['contrastText']
                  }
                >
                  {t('wallet.available')}: &nbsp;
                  {ValidatePrice(availableCoin?.balance)}
                  &nbsp;
                  {conversionData.currency.name}
                  &nbsp; ≈ &nbsp;
                  {ValidatePrice(priceAvailable ?? 0)}$
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )}
            </Box>
            <Box marginTop="30px">
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
              >
                {t('wallet.convert.chooseCurrencyOfPurchase')}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
              >
                {currencyList ? (
                  <ArzSepaarSelect
                    options={currencyList}
                    value={conversionData.destination_currency}
                    callback={(e) =>
                      conversionDataChange('destination_currency', e)
                    }
                  />
                ) : (
                  <Skeleton
                    variant="rounded"
                    animation="wave"
                    height={35}
                    sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
                  />
                )}
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
              >
                {t('wallet.convert.sellPrice')}
                &nbsp;
                {getFormattedCurrencyLabel(conversionData.destination_currency)}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                padding="10px"
                sx={{
                  width: { xs: '70%', lg: '55%', md: '55%' },
                  backgroundColor: (theme) =>
                    (theme.palette.secondary as ArzSepaarColor)['100'],
                  borderRadius: '8px',
                }}
              >
                {conversionData.destination_currency.price ? (
                  <Typography>
                    {conversionData.destination_currency.price}
                  </Typography>
                ) : (
                  <Skeleton />
                )}
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
              >
                {getFormattedCurrencyLabel(conversionData.currency)}
                &nbsp;
                {t('wallet.convert.amount')}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
              >
                <TextField
                  placeholder="0.000000"
                  onChange={(e) =>
                    conversionDataChange('amount', e.target.value)
                  }
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box
          padding="15px"
          marginTop="5px"
          display="flex"
          flexDirection="column"
        >
          <Typography
            variant="xxSmallMedium"
            color={(theme) =>
              (theme.palette.primary as ArzSepaarColor)['contrastText']
            }
          >
            {t('wallet.afterThisAction')}
          </Typography>
          {conversionData.currency.name ? (
            <Typography
              variant="xxSmallSemiBold"
              color={(theme) =>
                (theme.palette.primary as ArzSepaarColor)['contrastText']
              }
              marginTop="5px"
            >
              {t('wallet.networkFee')}: &nbsp;
              {networkFeeDestinationCurrency}
              &nbsp;
              {getFormattedCurrencyLabel(conversionData.destination_currency)} ({networkFeeUSD?.toFixed(6)}$)
            </Typography>
          ) : (
            <Skeleton variant="text" animation="wave" />
          )}
          <Typography
            variant="largeBold"
            color={(theme) => (theme.palette.primary as ArzSepaarColor)['dark']}
            marginTop="24px"
          >
            {t('wallet.youReceive')}
          </Typography>
          {conversionData.currency.name ? (
            <Typography
              variant="xLarge"
              color={(theme) => (theme.palette.tertiary as ArzSepaarColor)['100']}
              marginTop="5px"
              sx={{ lineBreak: 'anywhere' }}
            >
              {ValidatePrice(Number(receivedAmount.toFixed(6)))}
              &nbsp;
              {getFormattedCurrencyLabel(conversionData.destination_currency)} (
              {ValidatePrice(
                Number(
                  (receivedAmountUSD ).toFixed(6)
                )
              )}
              $)
            </Typography>
          ) : (
            <Skeleton variant="text" animation="wave" />
          )}
          <Box>
            <Button
              variant="contained"
              onClick={() => generateConversion()}
              disabled={generateLoading}
            >
              {generateLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : (
                <Typography variant="smallMedium">
                  {t('wallet.convert.createRequest')}
                </Typography>
              )}
            </Button>
          </Box>
        </Box>
      </MainContainer>
    </Box>
  );
};

export default Convert;
