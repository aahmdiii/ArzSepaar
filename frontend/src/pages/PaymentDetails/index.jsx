import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { IoMdSearch } from 'react-icons/io';
import Footer from '../../components/MainFooter';
import PanelContentTableTab
  from '../../components/PanelContentTableTab';
import CompletedImg from '../../media/png/check-mark.png';
import InCompletedImg from '../../media/png/uncheck-mark.png';
import ErrorScreen from '../../components/ErrorScreen';
import ActivityIndicator from '../../components/LoadingPage';
import { IMG } from '../../helpers/images';
import 'react-toastify/dist/ReactToastify.min.css';
import { PROVIDER_PAYMENT_METHODS } from '../../configs/consts';
import {
  getOrderInstance,
  generatePayment,
  getCurrencies,
}
  from '../../apis';
import styles from './index.module.scss';

export default function PaymentDetails() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id');
  const [type] = useState('Provider');
  const [items] = useState(
    PROVIDER_PAYMENT_METHODS?.filter(
      (
        option,
      ) => option.type === type,
    ).map(
      (option) => option.value,
    ),
  );
  const [selectedTab, setSelectedTab] = useState(
    PROVIDER_PAYMENT_METHODS[0].value,
  );
  const [searchValue] = useState();
  const [data, setData] = useState([]);
  const [statusErr, setStatusErr] = useState(0);
  const [locked, setLock] = useState(false);
  const [dataOrigin, setDataOrigin] = useState([]);
  const [orderInfo, setOrderInfo] = useState([]);
  const [orderAmount, setOrderAmount] = useState();
  const history = useNavigate();
  const notify = (title = '', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const filterBySearch = (event) => {
    const query = event.target.value;
    let updatedList = [...dataOrigin];
    updatedList = updatedList?.filter(
      (item) => item.name.toLowerCase()
        .indexOf(query.toLowerCase()) !== -1,
    );
    setData(updatedList);
  };

  const sendData = (item) => {
    if (!orderInfo?.shop_active) {
      notify('This shop is not active', false);
      return;
    }

    if (locked) return;
    setLock(true);
    const currency = {
      currency: item.currency_id,
    };

    generatePayment(id, currency).then((res) => {
      if (res.address) history(`/invoice/?id=${res.id}`);
      else if (res.error) {
        notify(Object.values(res.msg)[0], false);
      } else {
        notify(res.data.detail, false);
      }
      setLock(false);
    });
  };

  useEffect(() => {
    if (selectedTab === 'Stable coins') {
      // eslint-disable-next-line array-callback-return,consistent-return
      setData(dataOrigin.filter((item) => {
        if (item.currency_stable.toLowerCase() === 'true') {
          const enabledItem = item;
          enabledItem.enabled = true;
          return enabledItem;
        }
      }));
    }
    if (selectedTab === 'Popular') {
      // eslint-disable-next-line array-callback-return,consistent-return
      setData(dataOrigin.filter((item) => {
        if (item.currency_popular.toLowerCase() === 'true') return item;
      }));
    }
    if (selectedTab === 'All') {
      // eslint-disable-next-line array-callback-return,consistent-return
      setData(dataOrigin);
    }
  }, [selectedTab, dataOrigin]);

  useEffect(() => {
    Promise.all(
      [getCurrencies(), getOrderInstance(id)],
    ).then((res) => {
      if (res[0].error || res[1].error) {
        if (res[0].error) setStatusErr(res[0].msg.status);
        if (res[1].error) setStatusErr(res[1].msg.status);
      } else {
        setDataOrigin(res[1].shop_currencies);
        setOrderInfo(res[1].shop_currencies);
        setOrderAmount(res[1].amount);
        setStatusErr(200);
      }
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  if (statusErr === 200) {
    return (
      <div className={styles.paymentContainer}>
        <div className={styles.mainHeader}>
          <h2>
            <span>DB Zion</span>
          </h2>
        </div>
        <div className={styles.paymentWrapper}>
          <div className={styles.paymentDetailsText}>
            Payment Details
          </div>
          <div className={styles.top}>
            <div className={styles.subTitle}>
              Shop:
              <span
                className={styles.subTitleBold}
              >
                {orderInfo?.shop_name}
              </span>
            </div>
          </div>
          <div className={styles.orderAmount}>
            <p>Order amount</p>
            <div id="amountOfPayment" className={styles.paymentAmountPrice}>
              {Number(orderAmount).toLocaleString(
                'US-en',
                { maximumFractionDigits: 7, minimumFractionDigits: 2 },
              )}
              <span className={styles.paymentAmountSymbol}>$</span>
            </div>
          </div>
          <div className={styles.divider} />
          <div className={styles.select}>
            Please select one of these payment methods
          </div>
          <div className={styles.tableContainer}>
            <PanelContentTableTab
              items={items || []}
              selectedTab={selectedTab}
              setSelectedTab={setSelectedTab}
            />
          </div>
          <div className={styles.inputFieldWrapper}>
            <IoMdSearch className={styles.iconSearch} />
            <input
              className={`${styles.search} ${styles.input}`}
              value={searchValue}
              onChange={filterBySearch}
              placeholder="BTC, ETC. USDT..."
              type="text"
            />
          </div>
          <div className={styles.coins}>
            {data.map((i) => (
              <button
                key={i.id}
                id={i.id}
                name={`coin ${i.coin_name} ${i.name}`}
                className={styles.coinsWrapper}
                onClick={() => sendData(i)}
                type="button"
              >
                <img
                  src={IMG[i.coin_name]}
                  alt="coin"
                  className={styles.coinImg}
                />
                <div>
                  <div className={styles.coinsName}>{i.coin_name}</div>
                  <div className={styles.search}>{i.name}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
        <ToastContainer hideProgressBar closeButton={false} />
        <Footer />
      </div>
    );
  }
  return <ErrorScreen status={statusErr} />;
}
