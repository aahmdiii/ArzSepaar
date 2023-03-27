import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { getCurrencies, withdrawals } from "../../../apis";
import { ToastContainer, toast } from "react-toastify";
import DropDownMenu from "./DropDownMenu";
import InputField from "../../../components/elements/InputField";
import Button from "../../../components/elements/Button";
import CompletedImg from "../../../media/png/check-mark.png";
import InCompletedImg from "../../../media/png/uncheck-mark.png";
import styles from "./PanelContentWithdraw.module.scss";

export default function PanelContentWithdraw({ value, title }) {
  const { defaultShop } = useSelector((state) => state.app);
  const [status, setStatus] = useState("USDT (Tron)");
  const [coin, setCoin] = useState([]);
  const [inputs, setInputs] = useState({
    fiat_amount: null,
    network: "",
    coin: "",
    shop: defaultShop?.id,
    address: "",
    note: "",
  });

  const notify = (title = "New shop added", status = true) =>
    toast(title, {
      icon: <img src={status ? CompletedImg : InCompletedImg} alt="checkMark" />,
    });

  const onChangeHandler = (text, input) => {
    setInputs((prev) => ({ ...inputs, [input]: text }));
  };

  const withdraw = () => {
    withdrawals(inputs).then((res) => {
      if (res.error) {
        notify(res.msg[1][0], false);
        console.log("error", res.msg[0], res.msg[1][0]);
      }
    });
  };
  useEffect(() => {
    getCurrencies().then((res) => {
      let tether = res.results.filter((i) => i.name === "Tether");
      setCoin(tether);
      setInputs({ ...inputs, coin: tether.id, network: tether.networks.find((i) => i.name === "Tron").id });
    });
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.panelContentTableWrapper}>
        <div className={styles.paddingRem}>
          <div className={styles.titleStyle1}>{title}</div>
          <div className={styles.titleStyle3}>Here you can withdraw your money. Please fill in all the field below and press Withdraw button</div>
          <div className={styles.font17b}>
            Choose cryptocurrency
          </div>
          <div className={styles.responsiveWidthWithdrawal}>
            <DropDownMenu itemsList={[{ id: 0, value: "USDT (Tron)" }]} selectedItem={status} setSelectedItem={setStatus} withoutMargin />
            <div className={styles.font12m}>
              Available: {value} {coin.code} ≈ {value} $
            </div>
            <div className={styles.font17b}>
              Wallet address
            </div>
            <InputField value={inputs.address} setValue={(text) => onChangeHandler(text, "address")} placeholder="Wallet address" />
            <div className={styles.font17b}>
              Amount
            </div>
            <InputField value={inputs.fiat_amount} setValue={(text) => onChangeHandler(text, "fiat_amount")} placeholder="Withdrawal amount" />
            <div className={styles.font12m}>
              Network fee: 0 ${/* 0.00012338 ETH (0.24 $) */}
            </div>
            <div className={styles.font17b}>
              Note
            </div>
            <textarea
              value={inputs.note}
              onChange={(e) => onChangeHandler(e.target.value, "note")}
              className={styles.inputFieldWrapper}
              placeholder="Note (Optional)"
            />
          </div>
          <div className={styles.divider} style={{ marginTop: 30 }} />
          <div className={styles.font17b}>
            You receive
          </div>
          <div className={styles.font24b}>
            {value} {coin.code} ( {value} $)
          </div>
          <Button title="Withdraw" fill style={{ width: 175 }} onClick={withdraw} />
          <ToastContainer hideProgressBar={true} closeButton={false} />
        </div>
      </div>
    </div>
  );
};
