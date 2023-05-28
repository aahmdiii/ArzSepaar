import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.min.css';
import InCompletedImg from '../../media/png/uncheck-mark.png';
import { getShops, generateInvoice, getCurrencies } from '../../apis';
import Button from '../../components/elements/Button';
import DropDownList from '../../components/elements/DropDownList';
import InputField from '../../components/elements/InputField';
import styles from './index.module.scss';

export default function SelectShop() {
  const history = useNavigate();
  const [data, setData] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [currency, setCurrency] = useState();
  const [shop, setShop] = useState({});
  const [value, setValue] = useState();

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
      // currency: currency.id,
    };
    console.log(currency.id);
    generateInvoice(shop.id, d)
      .then((res) => history(
        `/payment/?id=${res.id}`,
      ));
  };

  useEffect(() => {
    getShops().then((res) => {
      setData(res.data.results);
    });
    getCurrencies().then((res) => {
      setCurrencies(res.results);
    });
  }, []);

  return (
    <div className={styles.wrapper}>
      <DropDownList
        title="Select shop"
        list={data}
        setTitle={setShop}
        id="shop-select"
      />
      <DropDownList
        title="Select currency"
        list={currencies}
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
