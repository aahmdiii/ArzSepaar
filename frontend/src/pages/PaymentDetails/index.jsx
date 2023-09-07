import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useParams, useNavigate } from 'react-router-dom';
import { IoMdSearch } from 'react-icons/io';
import Footer from '../../components/MainFooter';
import PanelContentTableTab
  from '../../components/PanelContentTableTab';
import CompletedImg from '../../media/png/check-mark.png';
import ErrorScreen from '../../components/ErrorScreen';
import ActivityIndicator from '../../components/LoadingPage';
import { IMG } from '../../helpers/images';
import 'react-toastify/dist/ReactToastify.min.css';
import { PROVIDER_PAYMENT_METHODS } from '../../configs/consts';
import styles from './index.module.scss';
import { publicApi } from '../../services/_public';
import UnCompletedImg from '../../media/png/uncheck-mark.png';

export default function PaymentDetails() {
  const { id } = useParams();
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
  const [locked, setLock] = useState(false);
  const [dataOrigin, setDataOrigin] = useState([]);
  const history = useNavigate();
  const notify = (title, status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };
  const filterBySearch = (event) => {
    const query = event.target.value;
    let updatedList = [...dataOrigin];
    updatedList = updatedList?.filter(
      (item) => item.name.toLowerCase()
        .indexOf(query.toLowerCase()) !== -1,
    );
    setData(updatedList);
  };

  const { mutate: getCurrencyShops, data: currencyShops } = publicApi.useGetCurrencies();
  const {
    mutate: getInvoicesOrder,
    data: orderInfo,
    isError: statusErr,
  } = publicApi.useGetInvoice(id);
  useEffect(() => {
    getCurrencyShops();
    getInvoicesOrder();
  }, []);
  useEffect(() => {
    setDataOrigin(orderInfo?.data.shop_currencies);
  }, [orderInfo]);
  const { mutate: generateInvoicePayment } = publicApi.useGenerateInvoicePayment(id);
  const sendData = (item) => {
    if (!orderInfo.data?.shop_active) {
      notify('This shop is not active', false);
      return;
    }
    if (locked) return;
    setLock(true);
    const currency = {
      currency: item.currency_id,
    };
    generateInvoicePayment(currency, {
      onSuccess: (response) => {
        history(`/payment/${response.data.id}`);
      },
      onError: (error) => {
        if (error.response.data.detail) {
          notify(error.response.data.detail, false);
        } else {
          notify(Object.values(error.response.data.detail)[0], false);
        }
        setLock(false);
      },
    });
  };

  useEffect(() => {
    if (dataOrigin) {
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
        setData(dataOrigin);
      }
    }
  }, [selectedTab, dataOrigin]);

  if (!currencyShops) return <ActivityIndicator />;
  if (currencyShops) {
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
                {orderInfo?.data.shop_name}
              </span>
            </div>
          </div>
          <div className={styles.orderAmount}>
            <p>Order amount</p>
            <div id="amountOfPayment" className={styles.paymentAmountPrice}>
              {Number(orderInfo?.data.amount).toLocaleString(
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
              placeholder="BTC, ETC, USDT..."
              type="text"
            />
          </div>
          <div className={styles.coins} id="coins">
            {data.map((i) => (
              <button
                key={i.id}
                id={i.currency_name}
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
        <Footer />
      </div>
    );
  }
  return <ErrorScreen status={statusErr?.msg.status} />;
}
