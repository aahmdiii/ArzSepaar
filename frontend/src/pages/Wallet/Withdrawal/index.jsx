import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Divider,
  Typography,
  TextField,
} from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { ReactComponent as ArrowLeft } from '../../../media/svg/arrow-left.svg';
import CustomSelect from '../../../components/CustomSelect';
import { ContentPage } from '../../../components/Content/index';
import CustomInput from '../../../components/CustomInput';
import { shopsApi } from '../../../services/_shops';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';

export default function Withdrawal({ setOpenWithdrawal }) {
  const { t } = useTranslation();
  const [currencyList, setCurrencyList] = useState();
  const [withdrawData, setWithDrawData] = useState({
    address: '',
    amount: '',
    currency: '',
    note: '',
  });
  const { mutate: postGenerateWithdraw } = shopsApi.useGenerateWithdraw();
  const { mutate: getCurrencies } = shopsApi.useGetCurrencies();
  const InvoiceNotify = (title = 'New invoice added', status = true) => {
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
    postGenerateWithdraw(withdrawData, {
      onError: (error) => {
        if (error.response.data.detail) {
          InvoiceNotify(error.response.data.detail, false);
        } else {
          Object.keys(error.response.data).forEach((key) => {
            InvoiceNotify(`${key} ${error.response.data[key][0]}`, false);
          });
        }
      },
      onSuccess: () => InvoiceNotify('Your withdraw has been sent', true),
    });
  };

  useEffect(() => {
    getCurrencies({}, {
      onSuccess: (data) => {
        const listCoins = [];
        setWithDrawData((prevDate) => ({
          ...prevDate,
          currency: data?.data[0].currency_name,
        }));
        // eslint-disable-next-line array-callback-return
        data?.data.map((coinName) => {
          listCoins.push({
            value: coinName.currency_name,
            label: coinName.currency_name,
          });
          setCurrencyList(listCoins);
        });
      },
    });
  }, []);

  const withdrawDataChange = (name, value) => {
    setWithDrawData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  return (
    <Box>
      <ToastContainer />
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button variant="text" colorText="black">
          <ArrowLeft />
          <Typography variant="mediumSemiBold" onClick={() => setOpenWithdrawal(false)}>{t('wallet.back')}</Typography>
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
              <Box width="55%" marginTop="10px" marginBottom="5px">
                {currencyList && (
                <CustomSelect
                  options={currencyList}
                  value={withdrawData.currency}
                  onChange={(selectedCurrency) => withdrawDataChange('currency', selectedCurrency)}
                />
                )}
              </Box>
              <Typography variant="xxSmallMedium" color="grayText.secondary">
                {t('wallet.available')}
                : 0.13307635 ETH ≈ 245.43 $
              </Typography>
            </Box>
            <Box marginTop="20px">
              <Typography variant="largeBold" color="grayText.primary">
                {t('wallet.walletAddress')}
              </Typography>
              <Box width="55%" marginTop="10px" marginBottom="5px">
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
            <Box width="55%" marginTop="10px">
              <CustomInput placeHolder={t('wallet.withdrawalAmount')} onChange={(value) => withdrawDataChange('amount', value)} />
            </Box>
            <Typography variant="xxSmallMedium" color="grayText.secondary">
              {t('wallet.networkFee')}
              : 0.00012338 ETH (0.24 $)
            </Typography>
          </Box>
          <Box marginTop="30px">
            <Typography variant="largeBold" color="grayText.primary">
              {t('wallet.note')}
            </Typography>
            <Box width="55%" marginTop="10px">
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
          <Typography variant="xxSmallSemiBold" color="grayText.secondary" marginTop="5px">
            {t('wallet.networkFee')}
            : 0.00012338 ETH (0.24 $)
          </Typography>
          <Typography variant="largeBold" color="grayText.primary" marginTop="20px">
            {t('wallet.youReceive')}
          </Typography>
          <Typography variant="xLarge" color="grayText.alpha" marginTop="5px">
            0 ETH (0.00 $)
          </Typography>
          <Box>
            <Button variant="contained" color="greenBtn" onClick={() => generateWithdraw()}>
              <Typography variant="smallMedium">
                {t('global.withdrawal')}
              </Typography>
            </Button>
          </Box>
        </Box>
      </ContentPage>
    </Box>
  );
}
