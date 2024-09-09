import React, {FC, useEffect, useState} from 'react';
import {ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import WidgetCoinSetting from '@merchant/app/modules/settings/pages/coins-settings/components/WidgetCoinSetting';
import {useTranslation} from 'react-i18next';
import {settingPaymentService} from '@merchant/app/modules/settings/core/service';
import {useMutation} from '@tanstack/react-query';
import {ICurrenciesItem} from '@merchant/core/models';
import {toast} from 'react-toastify';
import {useShopContext} from '@merchant/core/context/ShopProvider';
import { IPayloadUpdateShop } from '@merchant/app/modules/settings/core/model';
import { changeCoinCode } from '@new-zion/helper';

const CoinsSettings:FC = ()  => {
  const { currentShop, setCurrentShop } = useShopContext();
  const { t } = useTranslation();
  const { mutate: getCurrencies, isLoading: isLoadingCurrencies } = useMutation(settingPaymentService.useGetCurrenciesShop);
  const { mutate: updateCurrencies } = useMutation(settingPaymentService.useUpdateShopCurrencies);
  const { mutate: updateShop } = useMutation(settingPaymentService.useUpdateShop);
  const [ currencies, setCurrencies ] = useState<ICurrenciesItem[]>([])
  const [ popularCoin, setPopularCoin ] = useState<ICurrenciesItem[]>([]);
  const [ stableCoin, setStableCoin ] = useState<ICurrenciesItem[]>([]);
  const [ otherCoin, setOtherCoin ] = useState<ICurrenciesItem[]>([]);
  const [isPopular, setIsPopular] = useState<boolean>(currentShop?.popular_enabled as boolean);
  const [isStableCoins, setIsStableCoins] = useState<boolean>(currentShop?.stable_enabled as boolean);
  const [isOtherCoins, setIsOtherCoins] = useState<boolean>(currentShop?.other_enabled as boolean);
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
    setStableCoin([]);
    setOtherCoin([]);
    setPopularCoin([]);
    setCurrencies([]);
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
  }, [isPopular, isStableCoins, isOtherCoins]);

  useEffect(() => {
    currencies.forEach((item) => {
      if (item.stable === 'True') {
        item.coin_code = changeCoinCode(item.coin_code);
        setStableCoin((prevState) => [
          ...prevState,
          item
        ])
      }if (item.popular === 'True') {
        item.coin_code = changeCoinCode(item.coin_code);
        setPopularCoin((prevState) => [
          ...prevState,
          item
        ])
      }
      if (item.popular === 'False' && item.stable === 'False') {
        item.coin_code = changeCoinCode(item.coin_code);
        setOtherCoin((prevState) => [
          ...prevState,
          item
        ])
      }
    })
  }, [currencies]);

  const chaneCoinCategoryStatus = (event: boolean, payload:IPayloadUpdateShop, changeStatusCategory: React.Dispatch<boolean>) => {
    updateShop({
      id: currentShop?.id as string,
      payload: payload
    }, {
      onSuccess: ({data}) => {
        setCurrentShop(data);
        changeStatusCategory(event as boolean)
        toast.success('Change status success!')
      }
    })
  }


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
          setActiveCoinCategory={(event) => {
            chaneCoinCategoryStatus(event, {popular_enabled: event as boolean}, setIsPopular);
          }}
          currencyList={popularCoin}
          title={t('settings.coinSetting.popular')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
        <WidgetCoinSetting
          isLoading={isLoadingCurrencies}
          callbackCoin={(event) => updateCurrenciesActive(event)}
          activeCoinCategory={isStableCoins}
          setActiveCoinCategory={(event) => {
            chaneCoinCategoryStatus(event, {stable_enabled: event as boolean}, setIsStableCoins);
          }}
          currencyList={stableCoin}
          title={t('settings.coinSetting.stable')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
        <WidgetCoinSetting
          isLoading={isLoadingCurrencies}
          callbackCoin={(event) => updateCurrenciesActive(event)}
          activeCoinCategory={isOtherCoins}
          setActiveCoinCategory={(event) => {
            chaneCoinCategoryStatus(event, {other_enabled: event as boolean}, setIsOtherCoins);
          }}
          currencyList={otherCoin}
          title={t('settings.coinSetting.other')}
          disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        />
      </Box>
    </>
  )
}

export default CoinsSettings;
