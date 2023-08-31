import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button, CircularProgress,
  Divider,
  Skeleton,
  Typography,
}
  from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import { ContentPage } from '../../../components/Content/index';
import CustomSelect from '../../../components/CustomSelect';
import CustomInput from '../../../components/CustomInput';
import { shopsApi } from '../../../services/_shops';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';

export default function Convert({ setOpen }) {
  const { t } = useTranslation();
  const [currencyList, setCurrencyList] = useState();
  const [availableCoin, setAvailableCoin] = useState(0);
  const [priceAvailable, setPriceAvailable] = useState();
  const [price, setPrice] = useState();
  const {
    mutate: postGenerateConversion,
    isLoading: generateLoading,
  } = shopsApi.useGenerateConversion();
  const { mutate: getCurrencies } = shopsApi.useGetCurrencies();
  const { mutate: getBalance, data: balance } = shopsApi.useGetBalance();

  const [conversionData, setConversionData] = useState({
    amount: '',
    destination_currency: '',
    currency: '',
  });
  const notifyToast = (title, status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };
  const generateConversion = () => {
    postGenerateConversion({
      destination_currency: conversionData.destination_currency.currency_name,
      amount: conversionData.amount,
      currency: conversionData.currency.currency_name,
    }, {
      onError: (error) => {
        if (error.response.data.detail) {
          notifyToast(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            const errors = `${key.charAt(0).toUpperCase() + key.slice(1)}: ${error.response.data[key][0]}`;
            notifyToast(errors, false);
          });
        }
      },
      onSuccess: () => {
        setOpen(false);
        setTimeout(() => {
          notifyToast(`${t('message.Your convert has been sent')}`, true);
        }, 100);
      },
    });
  };

  useEffect(() => {
    getBalance();
    getCurrencies({}, {
      onSuccess: (data) => {
        const listCoins = [];
        setConversionData((prevDate) => ({
          ...prevDate,
          currency: data?.data[0],
          data: data?.data[0],
          destination_currency: data?.data[0],
        }));
        // eslint-disable-next-line array-callback-return
        data?.data.map((coinName) => {
          listCoins.push({
            value: coinName,
            label: coinName.currency_name,
          });
          setCurrencyList(listCoins);
        });
      },
    });
  }, []);
  function validatePrice(value) {
    if (value > 0) {
      return value;
    }
    return 0;
  }
  const conversionDataChange = (name, value) => {
    setConversionData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    setPrice(conversionData.currency.currency_fee * conversionData.currency.currency_price);
    const dataBalance = balance?.data.filter(
      (item) => {
        if (item.currency_name === conversionData.currency.currency_name) {
          return item;
        }
        return false;
      },
    );
    if (dataBalance) {
      setPriceAvailable(
        validatePrice(dataBalance[0]?.balance) * conversionData.currency.currency_price,
      );
      setAvailableCoin(dataBalance[0]);
    }
  }, [conversionData.currency]);

  return (
    <Box>
      <ToastContainer />
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black" onClick={() => setOpen(false)}>
          <ArrowLeft />
          <Typography variant="mediumSemiBold">{t('wallet.back')}</Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              {t('wallet.balanceConvert')}
            </Typography>
            <Typography sx={{ mt: 1 }} variant="smallMedium" color="grayText.secondary">
              {t('wallet.sellCryptocurrencies')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.chooseCryptocurrencyForSale')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                {currencyList ? (
                  <CustomSelect
                    options={currencyList}
                    value={conversionData.currency}
                    onChange={(selectedCurrency) => conversionDataChange('currency', selectedCurrency)}
                  />
                ) : (
                  <Skeleton variant="rounded" animation="wave" height={35} sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }} />
                )}
              </Box>
              {
                conversionData.currency.currency_name
                  ? (
                    <Typography variant="xxSmallMedium" color="grayText.secondary">
                      {t('wallet.available')}
                      :
                      &nbsp;
                      {validatePrice(availableCoin?.balance)}
                      &nbsp;
                      {conversionData.currency.currency_name}
                      &nbsp;
                      ≈
                      &nbsp;
                      {validatePrice(priceAvailable)}
                      $
                    </Typography>
                  ) : (
                    <Skeleton variant="text" animation="wave" />
                  )
              }
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.chooseCurrencyOfPurchase')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                {currencyList ? (
                  <CustomSelect
                    options={currencyList}
                    value={conversionData.destination_currency}
                    onChange={(selectedCurrency) => conversionDataChange('destination_currency', selectedCurrency)}
                  />
                ) : (
                  <Skeleton variant="rounded" animation="wave" height={35} sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }} />
                )}
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.sellPrice')}
                &nbsp;
                {conversionData.destination_currency.currency_name}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{
                  width: { xs: '68%', lg: '53%', md: '53%' },
                  backgroundColor: 'baGray.main',
                  borderRadius: '8px',
                  padding: '10px',
                }}
              >
                {
                  conversionData.destination_currency.currency_price
                    ? (
                      <Typography>
                        {conversionData.destination_currency.currency_price}
                      </Typography>
                    ) : (
                      <Skeleton />
                    )
                }
              </Box>
            </Box>
            <Box marginTop="30px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.quantity')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomInput placeHolder="0,00" onChange={(value) => conversionDataChange('amount', value)} />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" marginTop="5px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            {t('wallet.afterThisAction')}
          </Typography>
          {
            conversionData.currency.currency_name
              ? (
                <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
                  {t('wallet.networkFee')}
                  :
                  &nbsp;
                  {conversionData.currency.currency_fee}
                  &nbsp;
                  {conversionData.currency.currency_name}
                  (
                  &nbsp;
                  {price}
                  $
                  )
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )
          }
          <Typography variant="largeBold" color="grayText.primary" marginTop="24px">
            {t('wallet.youReceive')}
          </Typography>
          {
            conversionData.currency.currency_name
              ? (
                <Typography variant="xLarge" color="grayText.alpha" marginTop="5px">
                  {validatePrice(
                    ((conversionData.currency.currency_price
                      / conversionData.destination_currency.currency_price)
                    * conversionData.amount)
                    - price
                    ,
                  )}
                  &nbsp;
                  {conversionData.destination_currency.currency_name}
                  (
                  {validatePrice(
                    ((conversionData.currency.currency_price
                      / conversionData.destination_currency.currency_price)
                    * conversionData.amount * conversionData.destination_currency.currency_price)
                    - price,
                  )}
                  $
                  )
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )
          }
          <Box>
            <Button variant="contained" color="greenBtn" onClick={() => generateConversion()} disabled={generateLoading}>
              {
                generateLoading
                  ? <CircularProgress color="inherit" size={25} />
                  : (
                    <Typography variant="smallMedium">
                      {t('wallet.createRequest')}
                    </Typography>
                  )
              }
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}
