import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Typography,
  TextField,
  Skeleton,
  CircularProgress,
} from '@mui/material';
import { toast } from 'react-toastify';
import { ReactComponent as ArrowLeft } from '../../../../media/svg/arrow-left.svg';
import CustomSelect from '../../../../components/CustomSelect';
import { ContentPage } from '../../../../components/Content/index';
import CustomInput from '../../../../components/CustomInput';
import { shopsApi } from '../../../../services/_shops';
import CompletedImg from '../../../../media/png/check-mark.png';
import UnCompletedImg from '../../../../media/png/uncheck-mark.png';

export default function Withdrawal({ setOpenWithdrawal }) {
  const { t } = useTranslation();
  const [currencyList, setCurrencyList] = useState();
  const [availableCoin, setAvailableCoin] = useState(0);
  const [withdrawData, setWithDrawData] = useState({
    address: '',
    amount: '',
    currency: '',
    note: '',
  });
  const [price, setPrice] = useState();
  const [priceAvailable, setPriceAvailable] = useState();
  const {
    mutate: postGenerateWithdraw,
    isLoading: generateLoading,
  } = shopsApi.useGenerateWithdrawAffiliate();
  const { mutate: getCurrencies } = shopsApi.useGetCurrencies();
  const { mutate: getBalance, data: balance } = shopsApi.useGetAffiliateBalance();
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

  const generateWithdraw = () => {
    postGenerateWithdraw({
      address: withdrawData.address,
      amount: withdrawData.amount,
      currency: withdrawData.currency.currency_name,
      note: withdrawData.note,
    }, {
      onError: (error) => {
        if (error.response.data.detail) {
          notifyToast(`${t(`message.${error.response.data.detail}`)}`, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            notifyToast(`${t(`message.${key}_${error.response.data[key][0]}`)}`, false);
          });
        }
      },
      onSuccess: () => {
        setOpenWithdrawal(false);
        setTimeout(() => {
          notifyToast(`${t('message.Your withdraw has been sent')}`, true);
        }, 100);
      },
    });
  };

  useEffect(() => {
    getBalance();
    getCurrencies({}, {
      onSuccess: (data) => {
        const listCoins = [];
        const currencies = data.data.filter((i) => i.currency_name === 'USDTTRC20');

        setWithDrawData((prevDate) => ({
          ...prevDate,
          currency: currencies[0],
          data: currencies[0],
        }));
        // eslint-disable-next-line array-callback-return
        currencies.map((coinName) => {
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

  useEffect(() => {
    setPrice(withdrawData.currency.currency_fee * withdrawData.currency.currency_price);
    const dataBalance = balance?.data.filter(
      (item) => {
        if (item.currency_name === withdrawData.currency.currency_name) {
          return item;
        }
        return false;
      },
    );
    if (dataBalance) {
      setPriceAvailable(
        validatePrice(dataBalance[0]?.balance) * withdrawData.currency.currency_price,
      );
      setAvailableCoin(dataBalance[0]);
    }
  }, [withdrawData.currency]);

  const withdrawDataChange = (name, value) => {
    setWithDrawData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  z;
  return (
    <Box>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black">
          <ArrowLeft />
          <Typography variant="mediumSemiBold" onClick={() => setOpenWithdrawal(false)}>
            {t('wallet.back')}
          </Typography>
        </Button>
      </Box>
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography variant="xLarge" color="grayText.primary">
              {t('global.withdrawal')}
            </Typography>
            <Typography sx={{ mt: 1 }} variant="smallMedium" color="grayText.secondary">
              {t('wallet.withdrawYourMoney')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.ChooseCryptocurrency')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                {currencyList ? (
                  <CustomSelect
                    options={currencyList}
                    value={withdrawData.currency}
                    onChange={(selectedCurrency) => withdrawDataChange('currency', selectedCurrency)}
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
              {
                withdrawData.currency.currency_name
                  ? (
                    <Typography variant="xxSmallMedium" color="grayText.secondary">
                      {t('wallet.available')}
                      :
                      &nbsp;
                      {validatePrice(availableCoin?.balance)}
                      &nbsp;
                      {withdrawData.currency.currency_name}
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
            <Box marginTop="20px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.walletAddress')}
              </Typography>
              <Box marginTop="10px" marginBottom="5px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
                <CustomInput
                  placeHolder={t('wallet.walletAddress')}
                  onChange={(value) => withdrawDataChange('address', value)}
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Box>
            <Typography variant="largeBold" color="grayText.primary">
              {t('global.amount')}
            </Typography>
            <Box marginTop="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
              <CustomInput
                placeHolder={t('wallet.withdrawalAmount')}
                onChange={(value) => withdrawDataChange('amount', value)}
              />
            </Box>
            {
              withdrawData.currency.currency_name
                ? (
                  <Typography variant="xxSmallMedium" color="grayText.secondary">
                    {t('wallet.networkFee')}
                    :
                    &nbsp;
                    {withdrawData.currency.currency_fee}
                    &nbsp;
                    {withdrawData.currency.currency_name}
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
          </Box>
          <Box marginTop="30px">
            <Typography variant="largeBold" color="grayText.primary">
              {t('wallet.note')}
            </Typography>
            <Box width="55%" marginTop="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
              <TextField
                variant="outlined"
                placeholder={t('wallet.noteOptional')}
                multiline
                maxRows={4}
                onChange={(e) => withdrawDataChange('note', e.target.value)}
              />
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Typography variant="xxSmallMedium" color="grayText.secondary">
            {t('wallet.afterThisAction')}
          </Typography>
          {
            withdrawData.currency.currency_name
              ? (
                <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
                  {t('wallet.networkFee')}
                  :
                  &nbsp;
                  {withdrawData.currency.currency_fee}
                  &nbsp;
                  {withdrawData.currency.currency_name}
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
          <Typography variant="largeBold" color="grayText.primary" marginTop="20px">
            {t('wallet.youReceive')}
          </Typography>
          {
            withdrawData.currency.currency_name
              ? (
                <Typography variant="xLarge" color="grayText.alpha" marginTop="5px" sx={{ wordBreak: 'break-all' }}>
                  {validatePrice(withdrawData.amount - withdrawData.currency.currency_fee)}
                  &nbsp;
                  {withdrawData.currency.currency_name}
                  (
                  {validatePrice(
                    (withdrawData.amount - withdrawData.currency.currency_fee)
                    * withdrawData.currency.currency_price,
                  )}
                  $
                  )
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )
          }
          <Box>
            <Button variant="contained" color="greenBtn" onClick={() => generateWithdraw()} disabled={generateLoading}>
              {
                generateLoading
                  ? <CircularProgress color="inherit" size={25} />
                  : (
                    <Typography variant="smallMedium">
                      {t('global.withdrawal')}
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
