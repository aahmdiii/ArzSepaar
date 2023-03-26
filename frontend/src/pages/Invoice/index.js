import React, { useEffect, useState } from "react";
import ActivityIndicator from "../../components/containers/LoadingPage";
import ContainerBox from "../../components/elements/ContainerBox";
import Footer from "../../components/elements/MainFooter";
import Timer from "./Timer";
import ErrorScreen from "../../components/elements/ErrorScreen";
import QRCode from "qrcode.react";
import { useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import CompletedImg from "../../media/png/check-mark.png";
import "react-toastify/dist/ReactToastify.min.css";
import { IoMdCopy } from "react-icons/io";
import moment from "moment";
import { getOrder } from "../../apis";
import { ceilPrecised } from "../../helpers/funcs";
import styles from './index.module.scss';

export default function Invoice() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [statusErr, setStatusErr] = useState(0);
  const [data, setData] = useState([]);
  const [expired, setExpired] = useState(false);
  const [timer, setTimer] = useState({ fill: false, value: "" });
  const notify = () =>
    toast("Address copied to clipboard", {
      icon: <img src={CompletedImg} alt="Address copied" />,
    });

  useEffect(() => {
    getOrder(id).then((res) => {
      const now = moment();
      const date = moment(res.due_date);
      var diff = date.diff(now);
      setTimer({ fill: true, value: diff });
      setData(res);

      if (res.error) {
        setStatusErr(res.msg.status);
      } else setStatusErr(200);
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  if (statusErr !== 200 || expired) return <ErrorScreen status={expired ? 999 : statusErr} />;
  return (
    <div style={{ height: "100vh", display: "flex", position: "relative", flexDirection: "column", justifyContent: "space-between" }}>
      <div className={styles.paymentHeader}>
        <h2>
          <span>DB Zion</span>
        </h2>
      </div>
      <div className={styles.invoiceContainer}>
        <div className={styles.invoiceWrapper}>
          <div className={styles.titleStyle1} style={{ marginBottom: 10 }}>
            Invoice
          </div>
          <div className={styles.subTitle1}>
            Send exactly <span>{`${ceilPrecised(Number(data?.amount), 6) || ""} ${data?.coin_code || ""}(${data?.network_name || ""}) `}</span> to the
            address or scan the QR code.
          </div>
          <div className={styles.subTitle2}>Check that the wallet address is correct before sending the transaction.</div>
          <div className={styles.divider} style={{ marginTop: 20, marginBottom: 20 }} />
          <div className={styles.subTitle2} style={{ opacity: 1 }}>
            The address is valid for the specified period only
          </div>
          {timer.fill && <Timer timer={timer.value} setData={setData} setExp={setExpired} />}
          <div className={styles.innerWrapper}>
            <div className={`${styles.flexRow} ${styles.flexWrap}`}>
              {data?.address && <QRCode value={data?.address} className={styles.qrCode} />}
              <div className={styles.qrCodeP} style={{ wordWrap: "break-word" }}>
                <div className={styles.subTitleInner}>Payment address</div>
                <div>
                  <div className={styles.subTitle2} style={{ opacity: 1 }}>
                    This wallet address is for <span>one transaction only</span>.
                  </div>
                </div>
                <div className={styles.subTitle2} style={{ opacity: 1, wordWrap: "break-word" }}>
                  For the next payment, you will need to request a new invoice.
                </div>
                <div className={styles.address} style={{ wordBreak: "break-all" }}>
                  {data?.address}
                </div>
              </div>
            </div>
            <div
              className={styles.button}
              onClick={() => {
                navigator.clipboard.writeText(data?.address);
                notify();
              }}
            >
              <IoMdCopy size={25} />
              <div className={styles.buttonTitle}>Copy address</div>
            </div>
          </div>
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
};
