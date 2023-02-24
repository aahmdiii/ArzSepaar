import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.min.css";
import InCompletedImg from "../media/png/uncheck-mark.png";
import { getShops, generateOrder } from "../apis";
import Button from "../components/elements/button";
import DropDownList from "../components/elements/drop-down-list";
import InputField from "../components/elements/input-field";
import { isNumber } from "lodash";

const SelectShop = () => {
  const history = useNavigate();
  const [data, setData] = useState([]);
  const [shop, setShop] = useState({});
  const [value, setValue] = useState();

  const notify = (title = "", status = true) =>
    toast(title, {
      icon: <img src={InCompletedImg} alt="checkMark" />,
    });

  const ConfirmHandler = () => {
    if (!shop.id || !Number(value)) {
      notify("Invalid input");
      return;
    }
    const d = { amount: value };
    generateOrder(shop.id, d).then((res) => history(`/payment/?id=${res.id}`));
  };

  useEffect(() => {
    getShops().then((res) => {
      console.log("res", res.data.results);
      setData(res.data.results);
    });
  }, []);

  return (
    <div>
      <DropDownList title={"Select Shop"} list={data} setTitle={setShop} />
      <div style={{ width: 300, marginLeft: 20 }}>
        <InputField isNumber title="" placeholder="amount" setValue={setValue} />
      </div>
      <Button title="Confirm" fill style={{ width: 100, marginLeft: 20 }} onClick={ConfirmHandler} />
      <ToastContainer hideProgressBar={true} closeButton={false} />
    </div>
  );
};

export default SelectShop;
