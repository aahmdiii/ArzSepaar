import {FC, useContext, useEffect, useState} from 'react';
import ModalConvert from '@merchant/app/modules/settings/pages/auto-convert/components/ModalConvert';
import MainPage from '@merchant/app/modules/settings/pages/auto-convert/components/MainPage';
import {Shop} from '@merchant/app/routing/PrivateRoutes';
import {useMutation} from '@tanstack/react-query';
import {settingPaymentService} from '@merchant/app/modules/settings/core/service';
import {toast} from 'react-toastify';
import {ICurrenciesItem} from '@merchant/core/models';
import {IOptionSelect} from '@merchant/app/modules/settings/core/model';
import DrawerConvert from '@merchant/app/modules/settings/pages/auto-convert/components/DrawerConvert';


const AutoConvert:FC = () => {
  const [ openModal, setOpenModal ] = useState<boolean>(false);
  const shopInfo = useContext(Shop);
  const { mutate: updateShop } = useMutation(settingPaymentService.useUpdateShop);
  const { mutate: getCurrencies } = useMutation(settingPaymentService.useGetCurrenciesShop);
  const { mutate: updateCurrency } = useMutation(settingPaymentService.useUpdateShopCurrencies);
  const [ autoConvertCurrency, setAutoConvertCurrency ] = useState<IOptionSelect[]>([]);
  const [currenciesList, setCurrenciesList] = useState<ICurrenciesItem[]>([]);
  const [currenciesListOriginal, setCurrenciesListOriginal] = useState<ICurrenciesItem[]>([]);
  const [autoConvertIsActive, setAutoConvertIsActive] = useState(shopInfo?.auto_convert);
  const [currencyAutoConvert, setCurrencyAutoConvert] = useState('')
  const updateAutoConvert = (event: boolean) => {
    updateShop({ id: shopInfo?.id as string, payload: {
      auto_convert: event
    } }, {
      onSuccess: ({data}) => {
        toast.success('Success Change');
      }
    })
  }

  const getCurrency = () => {
    getCurrencies({ id: shopInfo?.id as string }, {
      onSuccess: ({data}) => {
        setCurrenciesList(prevList => {
          return prevList.map(item => item).concat(data.results);
        });
        setCurrenciesListOriginal(prevList => {
          return prevList.map(item => item).concat(data.results);
        });
        const convertedCurrencies = data.results.map((item:ICurrenciesItem) => ({
          label: item.currency_name,
          value: item.currency_id
        }));

        setAutoConvertCurrency(prevList => [
          ...prevList,
          ...convertedCurrencies
        ]);
      }
    })
  }

  const updateAutoConvertCurrency = (event: string) => {
    updateShop({ id: shopInfo?.id as string, payload: {
      auto_convert_currency: event
    } }, {
      onSuccess: ({data}) => {
        setCurrencyAutoConvert(event);
        toast.success('Success Change');
      }
    })
  }

  const updateCurrencyAutoConvert = (event: boolean, targetCoin: ICurrenciesItem) => {
    updateCurrency({ id: shopInfo?.id, currenciesId: targetCoin.id, payload: {
      auto_convert: event as boolean
    }}, {
      onSuccess: ({data}) => {
        toast.success('Success')
        currenciesList.map((item) => {
          if (item.id === targetCoin.id) {
            item.auto_convert = event;
          }
        });
      }
    })
  }

  const searchCurrency = (event:string) => {
    const lowerCaseEvent = event.toLowerCase();
    const filteredItems = currenciesListOriginal.filter((item) => item.currency_name.toLowerCase().includes(lowerCaseEvent));
    setCurrenciesList(filteredItems);
  }

  useEffect(() => {
    getCurrency();
    if (shopInfo && shopInfo?.auto_convert_currency !== null) {
      setCurrencyAutoConvert(shopInfo.auto_convert_currency as string)
    }
  }, []);

  return (
    <>
      <MainPage
        callback={() => setOpenModal(true)}
        autoConvertSwitchValue={autoConvertIsActive as boolean}
        setAutoConvertSwitchValue={(event) => {
          updateAutoConvert(event);
          setAutoConvertIsActive(event)
        }}
        currencyList={currenciesList}
      />
      <ModalConvert
        isOpen={openModal}
        setIsOpen={setOpenModal}
        zionSelectOptions={autoConvertCurrency}
        listCurrency={currenciesList}
        callbackSelectBox={(event) => updateAutoConvertCurrency(event)}
        changeAutoConvertStatus={(event, currencyTargetItem) => updateCurrencyAutoConvert(event, currencyTargetItem)}
        autoConvertValue={currencyAutoConvert}
        setSearchCoin={(event) => searchCurrency(event)}
      />
      <DrawerConvert
        isOpen={openModal}
        setIsOpen={setOpenModal}
        zionSelectOptions={autoConvertCurrency}
        listCurrency={currenciesList}
        callbackSelectBox={(event) => updateAutoConvertCurrency(event)}
        changeAutoConvertStatus={(event, currencyTargetItem) => updateCurrencyAutoConvert(event, currencyTargetItem)}
        autoConvertValue={currencyAutoConvert}
        setSearchCoin={(event) => searchCurrency(event)}
      />
    </>
  )
}

export default AutoConvert;
