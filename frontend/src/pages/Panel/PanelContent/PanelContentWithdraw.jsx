import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { ToastContainer, toast } from 'react-toastify';
import { getCurrencies, withdrawals } from '../../../apis';
import DropDownMenu from './DropDownMenu';
import InputField from '../../../components/elements/InputField';
import Button from '../../../components/elements/Button';
import CompletedImg from '../../../media/png/check-mark.png';
import InCompletedImg from '../../../media/png/uncheck-mark.png';
import styles from './PanelContentWithdraw.module.scss';

export default function PanelContentWithdraw({ value, title }) {
  const { defaultShop } = useSelector((state) => state.app);
  const [status, setStatus] = useState('USDT (Tron)');
  const [coin, setCoin] = useState([]);
  const [inputs, setInputs] = useState({
    fiat_amount: null,
    network: '',
    coin: '',
    shop: defaultShop?.id,
    address: '',
    note: '',
  });

  const notify = (notifTitle = 'New shop added', notifStatus = true) => toast(notifTitle, {
    icon: <img src={notifStatus ? CompletedImg : InCompletedImg} alt="checkMark" />,
  });

  const onChangeHandler = (text, input) => {
    setInputs(() => ({ ...inputs, [input]: text }));
  };

  const withdraw = () => {
    withdrawals(inputs).then((res) => {
      if (res.error) {
        notify(res.msg[1][0], false);
        console.log('error', res.msg[0], res.msg[1][0]);
      }
    });
  };
  useEffect(() => {
    getCurrencies().then((res) => {
      const tether = res.results.filter((i) => i.name === 'Tether');
      setCoin(tether);
      setInputs({ ...inputs, coin: tether.id, network: tether.networks.find((i) => i.name === 'Tron').id });
    });
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.paddingWrapper}>
          <div className={styles.title}>{title}</div>
          <div className={styles.caption}>
            Here you can withdraw your money.
            Please fill in all the field below and press Withdraw button
          </div>
          <div className={styles.titleCase}>
            Choose cryptocurrency
          </div>
          <div className={styles.elementsWrapper}>
            <DropDownMenu
              itemsList={[{ id: 0, value: 'USDT (Tron)' }]}
              selectedItem={status}
              setSelectedItem={setStatus}
              withoutMargin
            />
            <div className={styles.hint}>
              Available:
              {' '}
              {value}
              {' '}
              {coin.code}
              {' '}
              ≈
              {' '}
              {value}
              {' '}
              $
            </div>
            <div className={styles.titleCase}>
              Wallet address
            </div>
            <InputField value={inputs.address} setValue={(text) => onChangeHandler(text, 'address')} placeholder="Wallet address" />
            <div className={styles.titleCase}>
              Amount
            </div>
            <InputField value={inputs.fiat_amount} setValue={(text) => onChangeHandler(text, 'fiat_amount')} placeholder="Withdrawal amount" />
            <div className={styles.hint}>
              Network fee: 0 $
              {/* 0.00012338 ETH (0.24 $) */}
            </div>
            <div className={styles.titleCase}>
              Note
            </div>
            <textarea
              value={inputs.note}
              onChange={(e) => onChangeHandler(e.target.value, 'note')}
              className={styles.textArea}
              placeholder="Note (Optional)"
            />
          </div>
          <div className={styles.divider} style={{ marginTop: 30 }} />
          <div className={styles.titleCase}>
            You receive
          </div>
          <div className={styles.receivableAmount}>
            {value}
            {' '}
            {coin.code}
            {' '}
            (
            {' '}
            {value}
            {' '}
            $)
          </div>
          <Button title="Withdraw" fill style={{ width: 175 }} onClick={withdraw} />
          <ToastContainer hideProgressBar closeButton={false} />
        </div>
      </div>
    </div>
  );
}
