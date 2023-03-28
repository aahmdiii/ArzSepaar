import React, { useEffect, useState } from "react";
import Footer from "../../components/elements/MainFooter";
import PanelContentTableTab from "../../components/elements/PanelContentTableTab";
import CompletedImg from "../../media/png/check-mark.png";
import InCompletedImg from "../../media/png/uncheck-mark.png";
import ErrorScreen from "../../components/elements/ErrorScreen";
import ActivityIndicator from "../../components/containers/LoadingPage";
import { IMG } from "../../helpers/images";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import { PROVIDER_PAYMENT_METHODS } from "../../configs/consts";
import { useSearchParams, useNavigate } from "react-router-dom";
import { IoMdSearch } from "react-icons/io";
import {getOrderInstance, generatePayment, getCurrencies } from "../../apis";
import styles from "./index.module.scss";

export default function PaymentDetails() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [type] = useState("Provider");
  const [items] = useState(PROVIDER_PAYMENT_METHODS?.filter((option) => option.type === type).map((option) => option.value));
  const [selectedTab, setSelectedTab] = useState(PROVIDER_PAYMENT_METHODS[0].value);
  const [searchValue] = useState();
  const [data, setData] = useState([]);
  const [statusErr, setStatusErr] = useState(0);
  const [locked, setLock] = useState(false);
  const [dataOrigin, setDataOrigin] = useState([]);
  const [orderInfo, setOrderInfo] = useState([]);
  const history = useNavigate();

  const notify = (title = "", status = true) =>
    toast(title, {
      icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
    });

  const filterBySearch = (event) => {
    const query = event.target.value;
    let updatedList = [...dataOrigin];
    updatedList = updatedList?.filter((item) => {
      return item.name.toLowerCase().indexOf(query.toLowerCase()) !== -1;
    });
    setData(updatedList);
  };

  const sendData = (item) => {
    if (!orderInfo?.shop_active) {
      notify("This shop is not active", false);
      return;
    }

    if (locked) return;
    setLock(true);
    const data = {
      currency: item.id,
    };

    generatePayment(id, data).then((res) => {
      if (res.address) history(`/invoice/?id=${res.id}`);
      else if (res.error) {
        notify(Object.values(res.msg)[0], false);
      } else {
        notify("Error", false);
      }
      setLock(false);
    });
  };

  useEffect(() => {
    if (selectedTab === "Stable coins") {
      const updatedList = dataOrigin?.filter((i) => i.coin_name === "Tether" || i.coin_name === "USD Coin" || i.coin_name === "Binance USD");
      setData(updatedList);
    }
    if (selectedTab === "Popular") {
      const updatedList = dataOrigin?.filter(
        (i) =>
          i.coin_name === "Tether" ||
          i.coin_name === "USD Coin" ||
          i.coin_name === "Binance USD" ||
          i.coin_name === "Ethereum" ||
          i.coin_name === "BNB" ||
          i.coin_name === "Bitcoin" ||
          i.coin_name === "XRP" ||
          i.coin_name === "Dogecoin"
      );
      setData(updatedList);
    }
    if (selectedTab === "All") {
      setData(dataOrigin);
    }
  }, [selectedTab, dataOrigin]);

  useEffect(() => {
    Promise.all([getCurrencies(), getOrderInstance(id)]).then((res) => {
      if (res[0].error || res[1].error) {
        if (res[0].error) setStatusErr(res[0].msg.status);
        if (res[1].error) setStatusErr(res[1].msg.status);
      } else {
        setDataOrigin(res[0].results);
        setOrderInfo(res[1]);
        setStatusErr(200);
      }
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  if (statusErr === 200)
    return (
      <div className={styles.container}>
        <div className={styles.paymentHeader}>
          <h2>
            <span>DB Zion</span>
          </h2>
        </div>
        <div className={styles.paymentDetailsWrapper}>
          <div className={styles.titleStyle1}>
            Payment Details
          </div>
          <div className={styles.flexRow}>
            <div className={styles.subTitle}>
              Shop:<span className={styles.subTitleBold}>{orderInfo?.shop_name}</span>
            </div>
          </div>
          <div className={styles.paymentAmountContainer}>
            <p>Order amount</p>
            <div className={styles.paymentAmountPrice}>
              {Number(orderInfo?.amount).toLocaleString("US-en", { maximumFractionDigits: 7, minimumFractionDigits: 2 })}
              <span className={styles.paymentAmountSymbol}>$</span>
            </div>
          </div>
          <div className={styles.divider} />
          <div className={styles.subTitle1}>Please select one of these payment methods</div>
          <div className={styles.panelContentTableTabContainer}>
            <PanelContentTableTab items={items || []} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
          </div>
          <div className={styles.inputFieldWrapper}>
            <IoMdSearch className={styles.icon} />
            <input className={`${styles.subTitle2} ${styles.input}`} value={searchValue} onChange={filterBySearch} placeholder={"BTC, ETC. USDT..."} type={"text"} />
          </div>
          <div className={styles.paymentCoinContainer}>
            {data.map((i) => (
              <div key={i.id} id={i.id} className={styles.paymentCoinWrapper} onClick={() => sendData(i)}>
                <img src={IMG[i.coin_name]} alt="coin" className={styles.coinImg} />
                <div>
                  <div className={styles.subTitle11}>{i.coin_name}</div>
                  <div className={styles.subTitle2}>{i.name}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <ToastContainer hideProgressBar={true} closeButton={false} />
        <Footer />
      </div>
    );
  else return <ErrorScreen status={statusErr} />;
};
