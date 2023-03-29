import React, { useEffect, useState } from "react";
import ActivityIndicator from "../../components/elements/LoadingPage";
import ContainerBox from "../../components/elements/ContainerBox";
import Footer from "../../components/elements/MainFooter";
import Timer from "./Timer";
import { useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import moment from "moment";
import { getOrder } from "../../apis";
import { ceilPrecised } from "../../helpers/funcs";
import styles from "./index.module.scss";
import Expired from "./Expired";
import Pending from "./Pending";
import Successful from "./Successful";

export default function Invoice() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [statusErr, setStatusErr] = useState(0);
  const [data, setData] = useState([]);
  console.log(data);
  const [expired, setExpired] = useState(false);
  const [timer, setTimer] = useState({ fill: false, value: "" });

  useEffect(() => {
    getOrder(id).then((res) => {
      const now = moment();
      const date = moment(res.due_date);
      let diff = date.diff(now);
      console.log("date", date);
      console.log("now", now);
      setTimer({ fill: true, value: diff });
      setData(res);

      if (res.error) {
        setStatusErr(res.msg.status);
      } else setStatusErr(200);
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  let x = <Pending data={data} />;
  if (data.completed_at) {
    x = <Successful />;
  } else if (statusErr !== 200 || expired) {
    x = <Expired />;
  }
  return (
    <div style={{ height: "100vh", display: "flex", position: "relative", flexDirection: "column", justifyContent: "space-between" }}>
      <div className={styles.header}>
        <h2>
          <span>DB Zion</span>
        </h2>
      </div>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.mainTitle} style={{ marginBottom: 10 }}>
            Invoice
          </div>
          <div className={styles.description}>
            Send exactly <span>{`${ceilPrecised(Number(data?.amount), 6) || ""} ${data?.coin_code || ""}(${data?.network_name || ""}) `}</span> to the
            address or scan the QR code.
          </div>
          <div className={styles.caption}>Check that the wallet address is correct before sending the transaction.</div>
          <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
          <div className={styles.caption} style={{ opacity: 1 }}>
            The address is valid for the specified period only
          </div>
          {timer.fill && <Timer timer={timer.value} setData={setData} setExp={setExpired} completed_at={data.completed_at} />}
          {x}
        </div>
        <ContainerBox
          title={"How long will payment take?"}
          subTitle={`After sending ${data?.coin_code || ""}(${
            data?.network_name || ""
          }) , you should wait for 3 confirmations of the blockchain. On average, one confirmation takes 10-60 minutes. As soon as the confirmation is received, amount will be sent to you account within 30 minutes - 3 hours.`}
        />
        <ToastContainer hideProgressBar={true} closeButton={false} />
      </div>
      <Footer />
    </div>
  );
}
