import {FC, useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import WidgetCoinSetting from '@merchant/app/modules/settings/pages/coins-settings/components/WidgetCoinSetting';
import {useTranslation} from 'react-i18next';
import {settingPaymentService} from '@merchant/app/modules/settings/core/service';
import {useMutation} from '@tanstack/react-query';
import {ICurrenciesItem} from '@merchant/core/models';
import {toast} from 'react-toastify';
import {useShopContext} from '@merchant/core/context/ShopProvider';

const CoinsSettings:FC = ()  => {
  const { currentShop } = useShopContext();
  const { t } = useTranslation();
  const { mutate: getCurrencies, isLoading: isLoadingCurrencies } = useMutation(settingPaymentService.useGetCurrenciesShop);
  const { mutate: updateCurrencies } = useMutation(settingPaymentService.useUpdateShopCurrencies);
  const [ currencies, setCurrencies ] = useState<ICurrenciesItem[]>([])
  const [ popularCoin, setPopularCoin ] = useState<ICurrenciesItem[]>([]);
  const [ stableCoin, setStableCoin ] = useState<ICurrenciesItem[]>([]);
  const [ otherCoin, setOtherCoin ] = useState<ICurrenciesItem[]>([]);
  const [isPopular, setIsPopular] = useState<boolean>(true);
  const [isStableCoins, setIsStableCoins] = useState<boolean>(true);
  const [isOtherCoins, setIsOtherCoins] = useState<boolean>(true);
  const updateCurrenciesActive = (currencyItem: ICurrenciesItem) => {
    updateCurrencies({
      id: currentShop?.id as string,
      currenciesId: currencyItem.id,
      payload: {
        active: !currencyItem.active
      }
    }, {
      onSuccess: ({data}) => {
        toast.success('Success Change');
        currencies.map((item) => {
          if (item.id === currencyItem.id) {
            item.active = !currencyItem.active
          }
        })
      }
    })
  }

  useEffect(() => {
    getCurrencies({
      id: currentShop?.id
    }, {
      onSuccess: ({ data }) => {
        data.results.forEach((item: ICurrenciesItem) => {
          setCurrencies((prevList => [
            ...prevList,
            item
          ]))
        })
      }
    })
  }, []);

  useEffect(() => {
    currencies.forEach((item) => {
      if (item.stable === 'True') {
        setStableCoin((prevState) => [
          ...prevState,
          item
        ])
      }if (item.popular === 'True') {
        setPopularCoin((prevState) => [
          ...prevState,
          item
        ])
      }
      if (item.popular === 'False' && item.stable === 'False') {
        setOtherCoin((prevState) => [
          ...prevState,
          item
        ])
      }
    })
  }, [currencies]);

  return (
    <>
      <ZionBaseCard
        isLine={false}
        moreDescription={t('settings.coinSetting.moreDescribe')}
        description={t('settings.coinSetting.describe')}
      />
      <Box mt={3}>
        <WidgetCoinSetting
          isLoading={isLoadingCurrencies}
          callbackCoin={(event) => updateCurrenciesActive(event)}
          activeCoinCategory={isPopular}
          setActiveCoinCategory={setIsPopular}
          currencyList={popularCoin}
          title={t('settings.coinSetting.popular')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
        <WidgetCoinSetting
          isLoading={isLoadingCurrencies}
          callbackCoin={(event) => updateCurrenciesActive(event)}
          activeCoinCategory={isStableCoins}
          setActiveCoinCategory={setIsStableCoins}
          currencyList={stableCoin}
          title={t('settings.coinSetting.stable')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
        <WidgetCoinSetting
          isLoading={isLoadingCurrencies}
          callbackCoin={(event) => updateCurrenciesActive(event)}
          activeCoinCategory={isOtherCoins}
          setActiveCoinCategory={setIsOtherCoins}
          currencyList={otherCoin}
          title={t('settings.coinSetting.other')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
      </Box>
    </>
  )
}

export default CoinsSettings;
