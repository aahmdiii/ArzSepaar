import React, { FC, useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ContentPage } from '@merchant/app/modules/wallet/core/style';
import { useNavigate } from 'react-router-dom';
import ArrowLeftIcon from '@new-zion/assets/svg/arrow-left.svg';
import { OTP, ZionSelect } from '@new-zion/theme-ui';
import { ZionColor } from '@mui/material/styles/createPalette';
import { affiliateService } from '../../../core/services';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';
import {
  IAvailableCoin,
  IOptionItem,
  IWithdrawalData,
} from '../../../core/model';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { apiSecurity } from '@merchant/app/modules/account/pages/security/core/service';
import { IWalletAddress } from '@merchant/app/modules/wallet/core/model';

const WithdrawalReferral: FC = () => {
  const { t } = useTranslation();
  const { currentShop } = useShopContext();
  const navigate = useNavigate();
  const [currencyList, setCurrencyList] = useState<IOptionItem[]>([]);
  const [withdrawData, setWithDrawData] = useState<IWithdrawalData>({
    address: '',
    amount: 0,
    currency: { name: '', fee: 0, price: 0 },
    note: '',
  });
  const [price, setPrice] = useState<number>();
  const [priceAvailable, setPriceAvailable] = useState<number>();
  const [availableCoin, setAvailableCoin] = useState<IAvailableCoin>({
    balance: 0,
    name: '',
  });
  const { mutate: postWithdrawal, isLoading: generateLoading } = useMutation(
    affiliateService.postWithdrawal
  );
  const [isOpenModalOtp, setIsOpenModalOtp] = useState<boolean>(false);
  const [walletList, setWalletList] = useState<IOptionItem[]>([]);
  const [allWalletAddress, setAllWalletAddress] = useState<IWalletAddress[]>(
    []
  );

  const generateWithdraw = (event: string) => {
    postWithdrawal(
      {
        id: currentShop?.id,
        body: {
          address: withdrawData.address,
          amount: withdrawData.amount,
          currency: withdrawData.currency.name,
          note: withdrawData.note,
          token: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          setTimeout(() => {
            toast.success('Your withdraw has been sent');
            navigate('/affiliate/dashboard/income');
          }, 100);
        },
      }
    );
  };
  const { mutate: getBalance, data: balance } = useMutation(
    affiliateService.useGetBalanceAvailable
  );
  const { mutate: getCurrencies } = useMutation(
    affiliateService.useGetCurrencies
  );
  const { mutate: getPayoutWallets } = useMutation(
    apiSecurity.useGetPayoutWallet
  );

  useEffect(() => {
    if (currentShop) {
      getBalance({ id: currentShop.id });
      getCurrencies(
        { id: currentShop.id },
        {
          onSuccess: ({ data }) => {
            const listCoins: IOptionItem[] = [];
            const currencies = data?.results?.filter(
              (i: any) => i.name === 'USDTTRC20'
            );

            setWithDrawData((prevDate) => ({
              ...prevDate,
              currency: currencies[0],
              data: currencies[0],
            }));
            currencies.map((coinName: any) => {
              listCoins.push({
                value: coinName,
                label: coinName.coin_code + `${coinName.network_token_standard ? ` (${coinName.network_token_standard})` : ''}`,
              });
              setCurrencyList(listCoins);
            });
          },
        }
      );
    }
    getPayoutWallets(
      {
        id: currentShop?.id,
        params: {
          limit: 10,
          offset: 0,
        },
      },
      {
        onSuccess: ({ data }) => {
          setAllWalletAddress(data?.results);
          setWithDrawData((prevDate) => ({
            ...prevDate,
            address: data?.results[0]?.address,
          }));
        },
      }
    );
    getBalance({ id: currentShop?.id as string });
    getCurrencies(
      { id: currentShop?.id as string },
      {
        onSuccess: ({ data }) => {
          const listCoins: IOptionItem[] = [];
          data?.results?.map((coinName: any) => {
            listCoins.push({
              value: coinName,
              label: coinName.coin_code + `${coinName.network_token_standard ? ` (${coinName.network_token_standard})` : ''}`,
            });
          });
          setCurrencyList(listCoins);
          setWithDrawData((prevDate) => ({
            ...prevDate,
            currency: data?.results[0],
            data: data?.results[0],
          }));
        },
      }
    );
  }, [currentShop]);

  function ValidPrice (value: number) {
    if (value > 0) {
      return value;
    }
    return 0;
  }

  useEffect(() => {
    const listWallets: IOptionItem[] = [];
    allWalletAddress.map((item) => {
      if (withdrawData.currency.name === item.currency) {
        listWallets.push({
          value: item.address,
          label: item.address,
        });
      }
    });
    setWithDrawData((prevState) => ({
      ...prevState,
      address: listWallets[0]?.value as string,
    }));
    setWalletList(listWallets);
    setPrice(withdrawData.currency.fee * withdrawData.currency.price);
    const dataBalance = balance?.data.filter((item: any) => {
      if (item.currency_name === withdrawData.currency.name) {
        return item;
      }
      return false;
    });
    if (dataBalance) {
      setPriceAvailable(
        ValidPrice(dataBalance[0]?.balance) * withdrawData.currency.price
      );
      setAvailableCoin(dataBalance[0]);
    }
  }, [withdrawData.currency]);

  const withdrawDataChange = (name: string, value: string | number) => {
    setWithDrawData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  return (
    <Box mt={2} mb={4}>
      <Box display="flex" alignItems="center" marginBottom="15px">
        <Button
          variant="text"
          sx={{ p: 0 }}
          onClick={() => navigate('/affiliate/dashboard/income')}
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
      <Divider />
      <ContentPage sx={{ mt: 3 }}>
        <Box padding="15px">
          <Box display="flex" flexDirection="column">
            <Typography
              variant="xLarge"
              color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              textTransform="capitalize"
            >
              {t('global.withdrawal')}
            </Typography>
            <Typography
              sx={{ mt: 1, opacity: '0.6' }}
              variant="smallMedium"
              color={(theme) => (theme.palette.primary as ZionColor)['dark']}
            >
              {t('wallet.withdrawYourMoney')}
            </Typography>
          </Box>
          <Box sx={{ mt: 3 }}>
            <Box>
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              >
                {t('wallet.chooseCryptocurrency')}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
              >
                <ZionSelect
                  options={currencyList}
                  callback={(selectedCurrency) =>
                    withdrawDataChange('currency', selectedCurrency)
                  }
                  value={withdrawData.currency}
                />
              </Box>
              {withdrawData?.currency.name ? (
                <Typography
                  variant="xxSmallMedium"
                  color={(theme) =>
                    (theme.palette.primary as ZionColor)['contrastText']
                  }
                >
                  {t('wallet.available')}: &nbsp;
                  {ValidPrice(availableCoin?.balance)}
                  &nbsp;
                  {withdrawData.currency.coin_code}
                  {withdrawData.currency.network_token_standard ? ` (${withdrawData.currency.network_token_standard})` : ''}
                  &nbsp; ≈ &nbsp;
                  {ValidPrice(priceAvailable ?? 0)}$
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )}
            </Box>
            <Box marginTop="20px">
              <Typography
                variant="largeBold"
                color={(theme) => (theme.palette.primary as ZionColor)['dark']}
              >
                {t('wallet.walletAddress')}
              </Typography>
              <Box
                marginTop="10px"
                marginBottom="5px"
                sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
              >
                <ZionSelect
                  options={walletList}
                  callback={(selectedCurrency) =>
                    withdrawDataChange('address', selectedCurrency)
                  }
                  value={withdrawData.address}
                />
              </Box>
              <Button onClick={() => navigate('/account/security')}>
                {t('global.addWallet')}
              </Button>
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box display="flex" flexDirection="column" padding="15px">
          <Box>
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ZionColor)['dark']}
            >
              {t('global.amount')}
            </Typography>
            <Box
              marginTop="10px"
              sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
            >
              <TextField
                placeholder={t('wallet.withdrawalAmount')}
                onChange={(value) =>
                  withdrawDataChange('amount', value.target.value)
                }
              />
            </Box>
            <Typography
              variant="xxSmallMedium"
              color={(theme) =>
                (theme.palette.primary as ZionColor)['contrastText']
              }
            >
              {t('wallet.networkFee')}: &nbsp;
              {withdrawData.currency.name ? (
                <Typography
                  variant="xxSmallSemiBold"
                  color={(theme) =>
                    (theme.palette.primary as ZionColor)['contrastText']
                  }
                  marginTop="5px"
                >
                  {withdrawData.currency.fee}
                  &nbsp;
                  {withdrawData.currency.coin_code}
                  {withdrawData.currency.network_token_standard ? ` (${withdrawData.currency.network_token_standard}) ` : ''}
                  ({price?.toFixed(6)}$)
                </Typography>
              ) : (
                <Skeleton variant="text" animation="wave" />
              )}
            </Typography>
          </Box>
          <Box marginTop="30px">
            <Typography
              variant="largeBold"
              color={(theme) => (theme.palette.primary as ZionColor)['dark']}
            >
              {t('wallet.note')}
            </Typography>
            <Box
              width="55%"
              marginTop="10px"
              sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}
            >
              <TextField
                variant="outlined"
                placeholder={t('wallet.noteOptional')}
                multiline
                rows={5}
                onChange={(e) => withdrawDataChange('note', e.target.value)}
              />
            </Box>
          </Box>
        </Box>
        <Divider />
        <Box padding="15px" display="flex" flexDirection="column">
          <Typography
            variant="xxSmallMedium"
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
          >
            {t('wallet.afterThisAction')}
          </Typography>
          {withdrawData.currency.name ? (
            <Typography
              variant="xxSmallSemiBold"
              color={(theme) =>
                (theme.palette.primary as ZionColor)['contrastText']
              }
              marginTop="5px"
            >
              {t('wallet.networkFee')}: &nbsp;
              {withdrawData.currency.fee}
              &nbsp;
              {withdrawData.currency.coin_code}
              {withdrawData.currency.network_token_standard ? ` (${withdrawData.currency.network_token_standard}) ` : ''}
              ({price?.toFixed(6)}$)
            </Typography>
          ) : (
            <Skeleton variant="text" animation="wave" />
          )}
          <Typography
            variant="largeBold"
            color={(theme) => (theme.palette.primary as ZionColor)['dark']}
            marginTop="20px"
          >
            {t('wallet.youReceive')}
          </Typography>
          {withdrawData.currency.name ? (
            <Typography
              variant="xLarge"
              color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              marginTop="5px"
              sx={{ lineBreak: 'anywhere' }}
            >
              {ValidPrice(withdrawData.amount - withdrawData.currency.fee)}
              &nbsp;
              {withdrawData.currency.coin_code}
              {withdrawData.currency.network_token_standard ? ` (${withdrawData.currency.network_token_standard}) ` : ''}
              (
              {ValidPrice(
                Number(
                  (
                    Number(withdrawData.amount - withdrawData.currency.fee) *
                    Number(withdrawData.currency.price)
                  ).toFixed(6)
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
              onClick={() => setIsOpenModalOtp(true)}
              disabled={generateLoading}
            >
              {generateLoading ? (
                <CircularProgress color="inherit" size={25} />
              ) : (
                <Typography variant="smallMedium">
                  {t('global.withdraw')}
                </Typography>
              )}
            </Button>
          </Box>
        </Box>
      </ContentPage>
      <OTP
        sendOtp={(event) => generateWithdraw(event)}
        isOpenModalOtp={isOpenModalOtp}
        setIsOpenModalOtp={setIsOpenModalOtp}
      />
    </Box>
  );
};

export default WithdrawalReferral;
