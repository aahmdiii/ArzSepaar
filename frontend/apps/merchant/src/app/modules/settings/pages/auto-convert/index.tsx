import { FC, useEffect, useState } from 'react';
import ModalConvert from '@merchant/app/modules/settings/pages/auto-convert/components/ModalConvert';
import MainPage from '@merchant/app/modules/settings/pages/auto-convert/components/MainPage';
import { useMutation } from '@tanstack/react-query';
import { settingPaymentService } from '@merchant/app/modules/settings/core/service';
import { toast } from 'react-toastify';
import { ICurrenciesItem } from '@merchant/core/models';
import { IOptionSelect } from '@merchant/app/modules/settings/core/model';
import DrawerConvert from '@merchant/app/modules/settings/pages/auto-convert/components/DrawerConvert';
import { useShopContext } from '@merchant/core/context/ShopProvider';
import { IProfile } from '@merchant/core/models/dto';

const AutoConvert: FC = () => {
  const { currentShop, setCurrentShop } = useShopContext();
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { mutate: updateShop } = useMutation(
    settingPaymentService.useUpdateShop
  );
  const { mutate: getCurrencies } = useMutation(
    settingPaymentService.useGetCurrenciesShop
  );
  const { mutate: updateCurrency } = useMutation(
    settingPaymentService.useUpdateShopCurrencies
  );
  const [autoConvertCurrency, setAutoConvertCurrency] = useState<
    IOptionSelect[]
  >([]);
  const [currenciesList, setCurrenciesList] = useState<ICurrenciesItem[]>([]);
  const [currenciesListOriginal, setCurrenciesListOriginal] = useState<
    ICurrenciesItem[]
  >([]);
  const [autoConvertIsActive, setAutoConvertIsActive] = useState(
    currentShop?.auto_convert
  );
  const [currencyAutoConvert, setCurrencyAutoConvert] = useState('');

  const updateAutoConvert = (event: boolean) => {
    updateShop(
      {
        id: currentShop?.id as string,
        payload: {
          auto_convert: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success Change');
          setCurrentShop((prevState) => ({
            ...(prevState as IProfile),
            auto_convert: event,
          }));
        },
      }
    );
  };

  const getCurrency = () => {
    getCurrencies(
      { id: currentShop?.id as string },
      {
        onSuccess: ({ data }) => {
          setCurrenciesList((prevList) => {
            return prevList.map((item) => item).concat(data.results);
          });
          setCurrenciesListOriginal((prevList) => {
            return prevList.map((item) => item).concat(data.results);
          });
          const convertedCurrencies = data.results.map(
            (item: ICurrenciesItem) => ({
              label: item.name,
              value: item.id,
            })
          );

          setAutoConvertCurrency((prevList) => [
            ...prevList,
            ...convertedCurrencies,
          ]);
        },
      }
    );
  };

  const updateAutoConvertCurrency = (event: string) => {
    updateShop(
      {
        id: currentShop?.id as string,
        payload: {
          auto_convert_currency: event,
        },
      },
      {
        onSuccess: ({ data }) => {
          setCurrencyAutoConvert(event);
          currenciesList.map((item) => {
            if (item.id === event) {
              setCurrentShop((prevState) => ({
                ...(prevState as IProfile),
                auto_convert_currency_name: item.name,
              }));
            }
          });
          toast.success('Success Change');
        },
      }
    );
  };
  const updateCurrencyAutoConvert = (
    event: boolean,
    targetCoin: ICurrenciesItem
  ) => {
    updateCurrency(
      {
        id: currentShop?.id,
        currenciesId: targetCoin.id,
        payload: {
          auto_convert: event as boolean,
        },
      },
      {
        onSuccess: ({ data }) => {
          toast.success('Success');
          currenciesList.map((item) => {
            if (item.id === targetCoin.id) {
              item.auto_convert = event;
            }
          });
        },
      }
    );
  };

  const searchCurrency = (event: string) => {
    const lowerCaseEvent = event.toLowerCase();
    const copyList = currenciesList;
    const filteredItems = copyList.filter((item) =>
      item.name.toLowerCase().includes(lowerCaseEvent)
    );
    setCurrenciesListOriginal(filteredItems);
  };

  useEffect(() => {
    getCurrency();
    if (currentShop && currentShop?.auto_convert_currency !== null) {
      setCurrencyAutoConvert(currentShop.auto_convert_currency as string);
    }
  }, []);
  return (
    <>
      <MainPage
        disableChange={currentShop?.membership?.shop_settings !== 'CHANGE' && currentShop?.membership !== null}
        callback={() => setOpenModal(true)}
        autoConvertSwitchValue={autoConvertIsActive as boolean}
        setAutoConvertSwitchValue={(event) => {
          updateAutoConvert(event);
          setAutoConvertIsActive(event);
        }}
        currencyList={currenciesList}
        autoConvertCurrencyName={
          currentShop?.auto_convert_currency_name as string
        }
      />
      <ModalConvert
        isOpen={openModal}
        setIsOpen={setOpenModal}
        zionSelectOptions={autoConvertCurrency}
        listCurrency={currenciesListOriginal}
        callbackSelectBox={(event) => updateAutoConvertCurrency(event)}
        changeAutoConvertStatus={(event, currencyTargetItem) =>
          updateCurrencyAutoConvert(event, currencyTargetItem)
        }
        autoConvertValue={currencyAutoConvert}
        setSearchCoin={(event) => searchCurrency(event)}
      />
      <DrawerConvert
        isOpen={openModal}
        setIsOpen={setOpenModal}
        zionSelectOptions={autoConvertCurrency}
        listCurrency={currenciesListOriginal}
        callbackSelectBox={(event) => updateAutoConvertCurrency(event)}
        changeAutoConvertStatus={(event, currencyTargetItem) =>
          updateCurrencyAutoConvert(event, currencyTargetItem)
        }
        autoConvertValue={currencyAutoConvert}
        setSearchCoin={(event) => searchCurrency(event)}
      />
    </>
  );
};

export default AutoConvert;
