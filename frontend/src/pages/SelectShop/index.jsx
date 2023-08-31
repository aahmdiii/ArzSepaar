import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';
import InCompletedImg from '../../media/png/uncheck-mark.png';
import Button from '../../components/Button';
import DropDownList from '../../components/DropDownList';
import InputField from '../../components/InputField';
import styles from './index.module.scss';
import { publicApi } from '../../services/_public';
import { shopsApi } from '../../services/_shops';

export default function SelectShop() {
  const history = useNavigate();
  const [, setCurrency] = useState();
  const [shop, setShop] = useState({});
  const [value, setValue] = useState();
  const { mutate: getCurrencyShops, data: currencies } = publicApi.useGetCurrencies();
  console.log(currencies);
  const { mutate: generateCreatInvoice } = shopsApi.usePostGenerateInvoice();
  const { mutate: getShops, data: dataShops } = shopsApi.useGetShops();
  const notify = (title = '') => toast(title, {
    icon: <img src={InCompletedImg} alt="checkMark" />,
  });

  const ConfirmHandler = () => {
    if (!shop.id || !Number(value)) {
      notify('Invalid input');
      return;
    }
    const d = {
      amount: value,
    };
    generateCreatInvoice(d, {
      onSuccess: (data) => {
        toast.success('Create invoice');
        history(
          `/invoice/${data.data.id}`,
        );
      },
      onError: () => toast.error('Can`t change shop'),
    });
  };
  useEffect(() => {
    getShops();
    getCurrencyShops();
  }, []);

  return (
    <div className={styles.wrapper}>
      <DropDownList
        title="Select shop"
        list={dataShops?.data.results}
        setTitle={setShop}
        id="shop-select"
      />
      <DropDownList
        title="Select currency"
        list={currencies?.data.results}
        setTitle={setCurrency}
        id="currency-select"
      />
      <div className={styles.amount}>
        <InputField
          isNumber
          title=""
          placeholder="amount"
          setValue={setValue}
          id="amount"
        />
      </div>
      <div className={styles.Confirm}>
        <Button
          title="Confirm"
          fill
          onClick={ConfirmHandler}
        />
      </div>
      <ToastContainer
        hideProgressBar
        closeButton={false}
      />
    </div>
  );
}
