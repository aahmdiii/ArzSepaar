import React, { useEffect, useState } from "react";
import QRCode from "qrcode.react";
import { useParams } from "react-router-dom";
import ContainerBox from "../components/elements/container-box";
import Footer from "../components/elements/footer";
import Timer from "../components/elements/timer";
import { useSearchParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import CompletedImg from "../media/png/check-mark.png";
import "react-toastify/dist/ReactToastify.min.css";
import { IoMdCopy } from "react-icons/io";
import moment from "moment";
import { getOrder } from "../apis";
import { ceilPrecised } from "../helpers/funcs";
import ActivityIndicator from "../components/containers/loading-page";
import ErrorScreen from "../components/containers/error-message";
const Invoice = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const id = searchParams.get("id");
  const [loaded, setLoading] = useState(0);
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
      console.log("RES", res.detail);
      const now = moment();
      const date = moment(res.due_date);
      var diff = date.diff(now);
      setTimer({ fill: true, value: diff });
      setData(res);

      if (res.error) {
        console.log("statuss", res.msg.status);
        setStatusErr(res.msg.status);
      } else setStatusErr(200);
    });
  }, []);

  if (statusErr === 0) return <ActivityIndicator />;
  if (statusErr !== 200 || expired) return <ErrorScreen status={expired ? 999 : statusErr} />;
  return (
    <div style={{ height: "100vh", display: "flex", position: "relative", flexDirection: "column", justifyContent: "space-between" }}>
      <div className="payment-header">
        <h2>
          <span>DB Zion</span>
        </h2>
      </div>
      <div className="invoice-container">
        <div className="invoice-wrapper">
          <div className="title-style-1" style={{ marginBottom: 10 }}>
            Invoice
          </div>
          <div className="sub-title-1">
            Send exactly{" "}
            <span>{`${ceilPrecised(Number(data?.expected_crypto), 6) || ""} ${data?.coin_name || ""}(${data?.network_name || ""}) `}</span> to the
            address or scan the QR code.
          </div>
          <div className="sub-title-2">Check that the wallet address is correct before sending the transaction.</div>
          <div className="divider" style={{ marginTop: 20, marginBottom: 20 }} />
          <div className="sub-title-2" style={{ opacity: 1 }}>
            The address is valid for the specified period only
          </div>
          {timer.fill && <Timer timer={timer.value} setData={setData} setExp={setExpired} />}
          <div className="inner-wrapper">
            <div className="flex-row flex-wrap">
              {data?.address && <QRCode value={data?.address} className="qr-code" />}
              <div className="qr-code-p" style={{ wordWrap: "break-word" }}>
                <div className="sub-title-inner">Payment address</div>
                <div>
                  <div className="sub-title-2" style={{ opacity: 1 }}>
                    This wallet address is for <span>one transaction only</span>.
                  </div>
                </div>
                <div className="sub-title-2" style={{ opacity: 1, wordWrap: "break-word" }}>
                  For the next payment, you will need to request a new invoice.
                </div>
                <div className="address" style={{ wordBreak: "break-all" }}>
                  {data?.address}
                </div>
              </div>
            </div>
            <div
              className="button"
              onClick={() => {
                navigator.clipboard.writeText(data?.address);
                notify();
              }}
            >
              <IoMdCopy size={25} />
              <div className="button-title">Copy address</div>
            </div>
          </div>
        </div>
        <ContainerBox
          title={"How long will payment take?"}
          subTitle={`After sending ${data?.coin_name || ""}(${
            data?.network_name || ""
          }) , you should wait for 3 confirmations of the blockchain. On average, one confirmation takes 10-60 minutes. As soon as the confirmation is received, amount will be sent to you account within 30 minutes - 3 hours.`}
        />
        <ToastContainer hideProgressBar={true} closeButton={false} />
      </div>
      <Footer />
    </div>
  );
};

export default Invoice;
