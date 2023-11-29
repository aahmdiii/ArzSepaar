import React, { useContext, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IInvoice, IShopCurrency } from '@checkout/core/models';
import { initialInvoice, TYPE_CURRENCIES } from '@checkout/core/constant';
import { LoadingContext } from '@checkout/core/context/Loading';
import { useMutation } from '@tanstack/react-query';
import { subscriptionApi } from './service';
import _ from 'lodash';

type Props = {
  setUrl: React.Dispatch<React.SetStateAction<string>>;
  subscription: IInvoice;
  setSubscription: React.Dispatch<React.SetStateAction<IInvoice>>;
  setCurrencies: React.Dispatch<React.SetStateAction<IShopCurrency[]>>;
};
const useApiHook = ({
  setUrl,
  subscription,
  setSubscription,
  setCurrencies,
}: Props) => {
  // ------------------------- variables --------------------------------
  const { id } = useParams();
  const navigate = useNavigate();
  const [filteredCurrencies, setFilteredCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const { setLoading } = useContext(LoadingContext);
  // ------------------------- methods --------------------------------
  const { mutate: getSubscription } = useMutation(
    subscriptionApi.getSubscriptionById
  );
  const { mutate: payment } = useMutation(subscriptionApi.generatePayment);
  const changeTab = (_event: React.SyntheticEvent, newValue: string) => {
    let filterCurrencies = [];
    setUrl(newValue);
    switch (newValue) {
    case TYPE_CURRENCIES.POPULAR:
      console.log(subscription.shop_currencies);
      filterCurrencies = subscription.shop_currencies.filter(
        (item) => item.currency_popular === 'True'
      );
      break;
    case TYPE_CURRENCIES.STABLE:
      console.log(subscription.shop_currencies);
      filterCurrencies = subscription.shop_currencies.filter(
        (item) => item.currency_stable === 'True'
      );
      break;
    default:
      console.log(subscription.shop_currencies);
      filterCurrencies = subscription.shop_currencies;
      break;
    }
    setCurrencies(filterCurrencies);
    setFilteredCurrencies(filterCurrencies);
  };

  const onChangeSearch = (value: string) => {
    setCurrencies(() =>
      filteredCurrencies.filter((item) =>
        item.name.includes(value.toUpperCase())
      )
    );
  };

  const generatePayment = (currency: string) => {
    const data = { currency: currency };
    setLoading(true);
    if (id) {
      payment(
        { id, data },
        {
          onSuccess: ({ data }) => {
            setLoading(false);
            setInterval(() => {
              navigate(`/payment/${data.id}`);
            }, 1000);
          },
          onError: () => {
            setLoading(false);
          },
        }
      );
    }
  };

  // ------------------------- useEffect --------------------------------
  useEffect(() => {
    setLoading(true);
    if (id)
      getSubscription(
        { id },
        {
          onSuccess: ({ data }) => {
            const subscriptionData = _.pick(data, [
              'id',
              'amount',
              'currency',
              'shop_name',
              'shop_active',
              'shop_currencies',
            ]);
            console.log(subscriptionData, 'subscriptionData');
            setLoading(false);
            if (subscriptionData.shop_active) {
              setSubscription(subscriptionData);
              const currenciesActive = data.shop_currencies.filter(
                (item: IShopCurrency) => item.active
              );
              setCurrencies(currenciesActive);
              setFilteredCurrencies(currenciesActive);
            } else {
              navigate(
                { pathname: '/error/503' },
                {
                  state: {
                    messageError: 'Shop in not Exist',
                    statusError: 503,
                  },
                }
              );
            }
          },
          onError: () => {
            setLoading(false);
            navigate({ pathname: '/error/404' });
          },
        }
      );
  }, [id]);

  return { changeTab, onChangeSearch, generatePayment };
};

export default useApiHook;
