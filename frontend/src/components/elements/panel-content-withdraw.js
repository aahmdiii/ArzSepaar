import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { getCoins, getCurrencies, getNetworkPercentage, getStatistics, withdrawals } from "../../apis";
import { ToastContainer, toast } from "react-toastify";
import DropDownMenu from "./drop-down-menu";
import InputField from "./input-field";
import Button from "./button";
import CompletedImg from "../../media/png/check-mark.png";
import InCompletedImg from "../../media/png/uncheck-mark.png";
import { object } from "prop-types";

// import {TransactionContext} from "../../contexts/transaction";

const PanelContentWithdraw = ({ selectedTab, setSelectedTab, stateType, value, title }) => {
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
      let tether = res.results.filter((i) => i.name === "Tether")[0];
      setCoin(tether);
      setInputs({ ...inputs, coin: tether.id, network: tether.networks.find((i) => i.name === "Tron").id });
    });
  }, []);

  return (
    <div className="w-100">
      <div className={"panel-content-table-wrapper"}>
        <div className="p-1_5-rem">
          <div className="title-style-1">{title}</div>
          <div className="title-style-3">Here you can withdraw your money. Please fill in all the field below and press Withdraw button</div>
          <div className="font-17-b" style={{ marginBottom: 10, marginTop: 30 }}>
            Choose cryptocurrency
          </div>
          <div className="responsive-width-withdrawal">
            <DropDownMenu itemsList={[{ id: 0, value: "USDT (Tron)" }]} selectedItem={status} setSelectedItem={setStatus} withoutMargin />
            <div className="font-12-m" style={{ marginTop: 10 }}>
              Available: {value} {coin.code} ≈ {value} $
            </div>
            <div className="font-17-b" style={{ marginBottom: 10, marginTop: 30 }}>
              Wallet address
            </div>
            <InputField value={inputs.address} setValue={(text) => onChangeHandler(text, "address")} placeholder="Wallet address" />
            <div className="font-17-b" style={{ marginBottom: 10, marginTop: 30 }}>
              Amount
            </div>
            <InputField value={inputs.fiat_amount} setValue={(text) => onChangeHandler(text, "fiat_amount")} placeholder="Withdrawal amount" />
            <div className="font-12-m" style={{ marginTop: 10 }}>
              Network fee: 0 ${/* 0.00012338 ETH (0.24 $) */}
            </div>
            <div className="font-17-b" style={{ marginBottom: 10, marginTop: 30 }}>
              Note
            </div>
            <textarea
              value={inputs.note}
              onChange={(e) => onChangeHandler(e.target.value, "note")}
              className="input-field-wrapper"
              placeholder="Note (Optional)"
            />
          </div>
          <div className="divider" style={{ marginTop: 30 }} />
          <div className="font-17-b" style={{ marginBottom: 10, marginTop: 30 }}>
            You receive
          </div>
          <div className="font-24-b color-gray-light" style={{ marginBottom: 10, marginTop: 10 }}>
            {value} {coin.code} ( {value} $)
          </div>
          <Button title="Withdraw" fill style={{ width: 175 }} onClick={withdraw} />
          <ToastContainer hideProgressBar={true} closeButton={false} />
        </div>
      </div>
    </div>
  );
};

export default PanelContentWithdraw;
