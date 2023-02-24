import React, { useState } from "react";
import ContainerBox from "./container-box";
import DropDownList from "./drop-down-list";
import Table from "./table-container";

const tableHead = [
  { item: "typeOfNotification", title: "Type of notification", flex: 2 },
  { item: "email", title: "Email", flex: 1 },
  { item: "account", title: "Account", flex: 1 },
];

const list = [
  { id: 1, title: "Login from unknown IP", email: true, account: false },
  { id: 2, title: "New payment received", email: false, account: false },
  { id: 3, title: "Payment approved", email: true, account: false },
  { id: 4, title: "Payment sent to hedge fund", email: false },
  { id: 5, title: "News and tips", email: true, account: false },
  { id: 6, title: "Withdrawal approved", email: false, account: false },
];
const SettingsNotifications = () => {
  //   const [data, setData] = useState(list);
  const onChange = (i) => {};
  return (
    <div>
      <ContainerBox title={"Notifications"} subTitle={"Here you can choose what types of notifications you'd like to receive"}>
        <Table tableHead={tableHead} list={list} notification={true} onChange={onChange} />
      </ContainerBox>
      <ContainerBox title={"Language"} subTitle={"Please, choose a language that you want to use for the notifications"}>
        <DropDownList title={"English"} list={[{ id: 1, title: "English" }]} />
      </ContainerBox>
    </div>
  );
};

export default SettingsNotifications;
