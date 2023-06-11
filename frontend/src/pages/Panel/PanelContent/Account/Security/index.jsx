import React, { useEffect, useState } from 'react';
import ContainerBox from '../../../../../components/elements/ContainerBox';
import Button from '../../../../../components/elements/Button';
import useWindowDimensions from '../../../../../helpers/windowDimensions';
import { getSessions } from '../../../../../apis';
import Table from './Table';
import styles from './index.module.scss';

export default function Security() {
  const changePassPage = () => {
    window.location.href = 'https://zion.ae/password_change/';
  };
  const tHead = [
    { item: 'created_at', title: 'Date' },
    { item: 'ip_address', title: 'IP' },
    { item: 'location', title: 'Location' },
    { item: 'status', title: 'Status', secondColor: 'success' },
  ];
  const tHeadFiltered = [
    { item: 'created_at', title: 'Date' },
    { item: 'ip_address', title: 'IP' },
  ];
  const [tableHead, setTableHead] = useState(tHead);
  const { width } = useWindowDimensions();
  const [data, setData] = useState([]);
  useEffect(() => {
    if (width > 480) setTableHead(tHead);
    else setTableHead(tHeadFiltered);
  }, [width]);
  useEffect(() => {
    getSessions().then((res) => setData(res.results.map((i) => ({
      ...i,
      created_at: i.created_at.substring(0, 10),
      location: 'Unknown',
      status: 'Successful login',
    }))));
  }, []);
  return (
    <>
      <ContainerBox
        title="Password"
        subTitle="We recommend to change your password at least once in a few months for security reasons"
        id="password"
      >
        <Button title="Change password" onClick={changePassPage} />
      </ContainerBox>
      <div>
        <ContainerBox title="Latest sessions" subTitle="Here you can see all the latest logins into your account">
          <div className={styles.divider} />
          <Table tableHead={tableHead} list={data} />
        </ContainerBox>
      </div>
    </>
  );
}
