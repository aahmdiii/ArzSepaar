import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import ContainerBox from '../../../components/ContainerBox';
import ConfigContainer from './ConfigContainer';
import { shopsApi } from '../../../services/_shops';

export default function CoinSettings() {
  const { defaultShop } = useSelector((state) => state.app);
  const [editIsOpen, setEditIsOpen] = useState(false);
  const [enables, setEnabled] = useState();
  const [pop] = useState(undefined);
  const [stable, setStable] = useState();
  const [other, setOther] = useState(undefined);
  const { t } = useTranslation();

  const {
    mutate: getCurrencies,
    data: currencies,
  } = shopsApi.useGetCurrencies();
  useEffect(() => {
    getCurrencies();
  }, []);
  useEffect(() => {
    setEnabled(currencies?.data.filter((item) => item.currency_popular === 'True'));

    setStable(currencies?.data.filter((item) => item.currency_stable.toLowerCase() === 'true'));

    setOther(currencies?.data.filter((item) => item.currency_stable === 'False' && item.currency_popular === 'False'));
  }, [defaultShop, currencies]);

  const {
    mutate: updateCurrencies,
  } = shopsApi.useUpdateCurrencies();
  useEffect(() => {
    if (defaultShop) {
      getCurrencies();
    }
  }, [defaultShop]);

  const changeCoinStatus = (status, currencyId) => {
    // eslint-disable-next-line array-callback-return
    let newList = [];
    let newOtherList = [];
    updateCurrencies({
      id: currencyId,
      active: !status,
    }, {
      onSuccess: () => {
        toast.success('Success change Status coin');
        newList = enables.filter((item) => {
          if (item.id === currencyId) {
            // eslint-disable-next-line no-param-reassign
            item.active = !item.active;
            return true;
          }
          return true;
        });
        newOtherList = other.filter((item) => {
          if (item.id === currencyId) {
            // eslint-disable-next-line no-param-reassign
            item.active = !item.active;
            return true;
          }
          return true;
        });
        setEnabled(newList);
        setOther(newOtherList);
      },
    });
  };
  if (!pop && !stable && !other) return;
  // eslint-disable-next-line consistent-return
  return (
    <Box>
      <ContainerBox
        style={{ '& .div:nth-child(1)': { marginBottom: '0 !important' } }}
        subTitle={t('setting.youCanChooseTheCryptocurrencies')}
        subTitleLink="#"
        subTitleLinkText={t('setting.readHowToUseTheseSettings')}
      />
      { enables && (
        <ConfigContainer
          title={t('setting.popularCoins')}
          list={enables}
          setList={setEnabled}
          setIsOpen={setEditIsOpen}
          isOpen={editIsOpen}
          changeCoinStatus={(active, id) => changeCoinStatus(active, id)}
        />
      )}
      { stable && (
        <ConfigContainer
          title={t('setting.stableCoins')}
          list={stable}
          changeCoinStatus={(active, id) => changeCoinStatus(active, id)}
          readOnly
        />
      )}
      { other && (
        <ConfigContainer
          title={t('setting.otherCoins')}
          list={other}
          changeCoinStatus={(active, id) => changeCoinStatus(active, id)}
          readOnly
        />
      )}
    </Box>
  );
}
