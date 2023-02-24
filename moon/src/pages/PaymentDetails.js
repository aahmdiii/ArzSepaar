import React, { useEffect, useState } from "react";
import Footer from "../../src/components/elements/footer";
import PanelContentTableTab from "../components/elements/panel-content-table-tab";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import { PROVIDER_PAYMENT_METHODS } from "../configs/consts";
import { useSearchParams, useNavigate } from "react-router-dom";
import { IoMdSearch } from "react-icons/io";
import { IMG } from "../helpers/images";
import { getCoins, getPublicShops, getShop, getOrderInstance, generatePayment } from "../apis";
import CompletedImg from "../media/png/check-mark.png";
import InCompletedImg from "../media/png/uncheck-mark.png";
import { ceilPrecised } from "../helpers/funcs";
import ErrorScreen from "../components/containers/error-message";
import ActivityIndicator from "../components/containers/loading-page";

const PaymentDetails = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // const amount = searchParams.get("amount");
  const id = searchParams.get("id");
  const [type] = useState("Provider"); // devMode
  const [items] = useState(PROVIDER_PAYMENT_METHODS?.filter((option) => option.type === type).map((option) => option.value));
  const [selectedTab, setSelectedTab] = useState(PROVIDER_PAYMENT_METHODS[0].value);
  const [searchValue, setSearchValue] = useState();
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
    console.log("filterBySearch");
    const query = event.target.value;
    var updatedList = [...dataOrigin];
    updatedList = updatedList?.filter((item) => {
      return item.code.toLowerCase().indexOf(query.toLowerCase()) !== -1;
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
      network: item.network.id,
      coin: item.id,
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
    console.log("selectedTab", selectedTab);
    if (selectedTab === "Stable coins") {
      const updatedList = dataOrigin?.filter((i) => i.code === "USDT" || i.code === "BUSD" || i.code === "USDC");
      setData(updatedList);
    }
    if (selectedTab === "Popular") {
      console.log("popular", dataOrigin);
      const updatedList = dataOrigin?.filter(
        (i) =>
          (i.code === "USDT" && i.network.name === "Tron") ||
          i.code === "BUSD" ||
          i.code === "USDC" ||
          i.code === "ETH" ||
          i.code === "BNB" ||
          i.code === "BTC" ||
          i.code === "XRP" ||
          i.code === "DOGE"
      );
      setData(updatedList);
    }
    if (selectedTab === "All") {
      setData(dataOrigin);
    }
  }, [selectedTab, dataOrigin]);

  useEffect(() => {
    Promise.all([getCoins(), getOrderInstance(id)]).then((res) => {
      let flattenCoins = [];
      if (res[0].error || res[1].error) {
        if (res[0].error) setStatusErr(res[0].msg.status);
        if (res[1].error) setStatusErr(res[1].msg.status);
      } else {
        res[0].results.map((c) => c.networks.map((n) => flattenCoins.push({ ...c, network: n })));
        setDataOrigin(flattenCoins);
        // setSelectedTab("Popular");
        setOrderInfo(res[1]);
        setStatusErr(200);
      }
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  if (statusErr === 200)
    return (
      <div style={{ height: "100vh", display: "flex", position: "relative", flexDirection: "column", justifyContent: "space-between" }}>
        <div className="payment-header">
          <h2>
            <span>DB Zion</span>
          </h2>
        </div>
        <div className="payment-details-wrapper">
          <div className="title-style-1" style={{ marginBottom: 10 }}>
            Payment Details
          </div>
          <div className="flex-row" style={{ margin: 0, padding: 0 }}>
            <div className="sub-title">
              Shop:<span className="sub-title-bold">{orderInfo?.shop_name}</span>
            </div>
          </div>
          <div className="payment-amount-container">
            <p>Order amount</p>
            <div className="payment-amount-price">
              {/* {amount && amount === "undefined" ? 0 : amount} <span className="payment-amount-symbol">$</span> */}
              {Number(orderInfo?.expected_fiat).toLocaleString("US-en", { maximumFractionDigits: 7, minimumFractionDigits: 2 })}
              {/* {Math.ceil(Number(orderInfo?.fiat_amount) * 1000000) / 1000000} */}
              {/* {Math.ceil(Number(orderInfo?.fiat_amount) * 10000000) / 10000000} */}
              {/* {ceilPrecised(Number(orderInfo?.fiat_amount), 6)} */}

              <span className="payment-amount-symbol">$</span>
            </div>
          </div>
          <div className="divider" />
          <div className="sub-title-1">Please select one of these payment methods</div>
          <div className={"panel-content-table-tab-container"}>
            <PanelContentTableTab items={items || []} selectedTab={selectedTab} setSelectedTab={setSelectedTab} />
          </div>
          <div className={`input-field-wrapper`}>
            <IoMdSearch className="icon" size={25} />
            <input className="sub-title-2" value={searchValue} onChange={filterBySearch} placeholder={"BTC, ETC. USDT..."} type={"text"} />
          </div>
          <div className="payment-coin-container">
            {data.map((i) => (
              <div key={i.name + i.network.id} id={i.code + i.network?.name} className="payment-coin-wrapper" onClick={() => sendData(i)}>
                <img src={IMG[i.code]} alt="bitcoin" className="coin-img" />
                <div>
                  <div className="sub-title-11">{i.code}</div>
                  <div className="sub-title-2">Network {i.network?.name}</div>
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

export default PaymentDetails;
