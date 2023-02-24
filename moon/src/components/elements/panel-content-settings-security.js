import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { getSessions } from "../../apis";
import Button from "./button";
import ContainerBox from "./container-box";
import Table from "./table-container";
import useWindowDimensions from "../../helpers/windowDimensions";

const tHead = [
  { item: "created_at", title: "Date" },
  { item: "ip_address", title: "IP" },
  { item: "location", title: "Location" },
  { item: "status", title: "Status", secondColor: "success" },
];
const tHeadFiltered = [
  { item: "created_at", title: "Date" },
  { item: "ip_address", title: "IP" },
];

const SettingsSecurity = () => {
  const [tableHead, setTableHead] = useState(tHead);
  const { width } = useWindowDimensions();
  const [TFA, setTFA] = useState(false);
  const [data, setData] = useState([]);

  useEffect(() => {
    getSessions().then((res) =>
      setData(res.results.map((i) => ({ ...i, created_at: i.created_at.substring(0, 10), location: "Unknown", status: "Successful login" })))
    );
  }, []);

  useEffect(() => {
    if (width > 480) setTableHead(tHead);
    else setTableHead(tHeadFiltered);
  }, [width]);

  return (
    <div>
      {/* <ContainerBox title={"Two factor authentication"} subTitle={"This option will make your account more secure"}>
        <Button title={TFA ? "Turn on" : "Turn off"} onClick={() => setTFA(!TFA)} />
      </ContainerBox> */}
      <ContainerBox title={"Latest sessions"} subTitle={"Here you can see all the latest logins into your account"}>
        <div className="divider" />
        <Table tableHead={tableHead} list={data} />
      </ContainerBox>
    </div>
  );
};

export default SettingsSecurity;
