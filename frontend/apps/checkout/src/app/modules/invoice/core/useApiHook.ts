import { IInvoice, IShopCurrency } from '@checkout/core/models';
import React, { useContext, useEffect, useState } from 'react';
import { LoadingContext } from '@checkout/core/context/Loading';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { initialInvoice, TYPE_CURRENCIES } from '@checkout/core/constant';
import { invoiceApi } from '@checkout/app/modules/invoice/core/service';
import _ from 'lodash';

type Props = {
  setUrl: React.Dispatch<React.SetStateAction<string>>;
  setCurrencies: React.Dispatch<React.SetStateAction<IShopCurrency[]>>;
  invoice: IInvoice;
  setInvoice: React.Dispatch<React.SetStateAction<IInvoice>>;
  setLoadingGenerate: React.Dispatch<React.SetStateAction<boolean>>;
};
const useApiHook = ({
  setUrl,
  setCurrencies,
  invoice,
  setInvoice,
  setLoadingGenerate,
}: Props) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [filteredCurrencies, setFilteredCurrencies] = useState<IShopCurrency[]>(
    initialInvoice.shop_currencies
  );
  const { setLoading } = useContext(LoadingContext);
  // ------------------------- methods --------------------------------
  const { mutate: getInvoice } = useMutation(invoiceApi.getInvoicesById);
  const { mutate: payment } = useMutation(invoiceApi.generatePayment);

  const changeTab = (newValue: string) => {
    let filterCurrencies = [];
    setUrl(newValue);
    switch (newValue) {
      case TYPE_CURRENCIES.POPULAR:
        filterCurrencies = invoice.shop_currencies.filter(
          (item) => item.currency_popular === 'True'
        );
        break;
      case TYPE_CURRENCIES.STABLE:
        filterCurrencies = invoice.shop_currencies.filter(
          (item) => item.currency_stable === 'True'
        );
        break;
      default:
        filterCurrencies = invoice.shop_currencies;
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

  const getInvoiceApi = () => {
    if (id)
      getInvoice(
        { id },
        {
          onSuccess: ({ data }) => {
            const invoiceData = _.pick(data, [
              'id',
              'amount',
              'amount_value',
              'currency',
              'shop_name',
              'shop_active',
              'shop_currencies',
              'network_name',
              'network_token_standard',
              'coin_code',
              'coin_is_native',
              'coin_name',
              'payment_created_at',
              'payment_id',
            ]);
            setLoading(false);
            if (invoiceData.shop_active) {
              invoiceData.shop_currencies = invoiceData.shop_currencies.filter(
                (item: IShopCurrency) => item.active
              );
              setInvoice(invoiceData);
              setCurrencies(invoiceData.shop_currencies);
              setFilteredCurrencies(invoiceData.shop_currencies);

              if (invoiceData.payment_created_at) {
                navigate(`/payment/${invoiceData.payment_id}`);
              }
            } else {
              navigate(
                { pathname: '/error/503' },
                {
                  state: {
                    messageError: 'Shop does not Exist',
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
  };

  const generatePayment = (currency: string) => {
    const data = { currency: currency };
    setLoadingGenerate(true);
    if (id) {
      payment(
        { id, data },
        {
          onSuccess: ({ data }) => {
            setLoadingGenerate(false);
            navigate(`/payment/${data.id}`);
          },
          onError: () => {
            setLoadingGenerate(false);
          },
        }
      );
    }
  };

  // ------------------------- useEffect --------------------------------
  useEffect(() => {
    setLoading(true);
    getInvoiceApi();
  }, [id]);

  useEffect(() => {
    changeTab(TYPE_CURRENCIES.POPULAR);
  }, [invoice]);

  return { changeTab, onChangeSearch, generatePayment };
};

export default useApiHook;
