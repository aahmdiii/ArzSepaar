import React, {useEffect, useState} from "react";
import {getSessions} from "../../../../apis";
import ContainerBox from "../../../../components/elements/ContainerBox";
import Table from "./Table";
import useWindowDimensions from "../../../../helpers/windowDimensions";
import styles from "./SettingsSecurity.module.scss";

const tHead = [
  {item: "created_at", title: "Date"},
  {item: "ip_address", title: "IP"},
  {item: "location", title: "Location"},
  {item: "status", title: "Status", secondColor: "success"},
];
const tHeadFiltered = [
  {item: "created_at", title: "Date"},
  {item: "ip_address", title: "IP"},
];

export default function SettingsSecurity() {
  const [tableHead, setTableHead] = useState(tHead);
  const {width} = useWindowDimensions();
  const [TFA, setTFA] = useState(false);
  const [data, setData] = useState([]);

  useEffect(() => {
    getSessions().then((res) =>
      setData(res.results.map((i) => ({
        ...i,
        created_at: i.created_at.substring(0, 10),
        location: "Unknown",
        status: "Successful login"
      })))
    );
  }, []);

  useEffect(() => {
    if (width > 480) setTableHead(tHead);
    else setTableHead(tHeadFiltered);
  }, [width]);

  return (
    <div>
      <ContainerBox title={"Latest sessions"} subTitle={"Here you can see all the latest logins into your account"}>
        <div className={styles.divider}/>
        <Table tableHead={tableHead} list={data}/>
      </ContainerBox>
    </div>
  );
};
