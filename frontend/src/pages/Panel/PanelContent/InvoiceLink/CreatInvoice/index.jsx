import React, { useEffect, useReducer, useState } from 'react';
import { toast } from 'react-toastify';
import style from './index.module.scss';
import DropDownMenu from '../../DropDownMenu';
import { createInvoice, getCurrencies } from '../../../../../apis';
import SearchBox from '../../../../../components/elements/SearchBox';
import Button from '../../../../../components/elements/Button';
import CompletedImg from '../../../../../media/png/check-mark.png';
import UnCompletedImg from '../../../../../media/png/uncheck-mark.png';

export default function CreateInvoice({ setOpen }) {
  const [currencies, setCurrencies] = useState();
  const reducer = (state, action) => ({ ...state, [action.field]: action.value });
  const [items, dispatch] = useReducer(reducer, {});
  const [checkedFix, setCheckedFix] = useState(false);
  const [checkedFee, setCheckedFee] = useState(false);
  const [checkedCommission, setCheckedCommission] = useState(false);
  const [locked, setLock] = useState(false);
  const InvoiceNotify = (title = 'New invoice added', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
  });
  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.results.map((prev) => ({ ...prev, value: prev.name }));
      coins.unshift({ id: 0, value: 'All currencies', code: null });
      setCurrencies(coins);
    });
  };
  useEffect(() => {
    getCurrenciesData();
  }, []);

  if (items.fee_paid_by_user === 'true') {
    items.fixed_rate = 'true';
  }
  useEffect(() => {
    if (checkedFee === true && checkedFix === false) {
      setCheckedFix(!checkedFix);
    }
  }, [checkedFee]);
  function invoice() {
    if (locked) return;
    createInvoice(items).then((res) => {
      if (res?.status === 200) {
        InvoiceNotify('New invoice link was successfully created');
        setLock(false);
        return;
      } InvoiceNotify('Error!', false);
      setLock(false);
    });
  }
  return (
    <div className={style.container}>
      <div className={style.wrapper}>
        <span className={style.new}>New Invoice link</span>
        <span className={style.text}>
          Here you can create a payment link and share it with your customer.
          This can be used in case they didn&apos;t pay enough by using regular payment tools.
          <span>&nbsp;How to create payment link?</span>
        </span>
        <span className={style.choose}>
          Choose a cryptocurrency
        </span>
        <div className={style.dropdown}>
          <DropDownMenu
            itemsList={currencies}
            selectedItem={items.payment__currency}
            dispatch={dispatch}
            field="payment__currency"
          />
        </div>
        <span className={style.choose}>
          Amount
        </span>
        <div className={style.dropdown}>
          <SearchBox
            placeholder="123"
            dispatch={dispatch}
            field="amount"
            value={items.amount}
          />
        </div>
        <span className={style.choose}>
          Order ID
        </span>
        <div className={style.dropdown}>
          <SearchBox
            placeholder="123"
            dispatch={dispatch}
            field="order_id"
            value={items.order_id}
          />
        </div>
        <span className={style.choose}>
          Order description (optional)
        </span>
        <div className={style.dropdown}>
          <div className={style.describeSection}>
            <textarea
              placeholder="Describe your order here"
              className={style.describe}
              defaultValue={items.description}
              onChange={(e) => dispatch(
                {
                  field: 'description',
                  value: e.target.value,
                },
              )}
            />
          </div>
        </div>
        <span className={style.choose}>
          Rate and fee settings
        </span>
        <div className={style.checkBox}>
          <label className={style.fixAndFee} htmlFor="Fix">
            <input
              type="checkbox"
              id="Fix"
              name="Fix"
              checked={checkedFix}
              value={!checkedFix}
              onChange={(e) => {
                setCheckedFix((prev) => !prev);
                dispatch(
                  {
                    field: 'fixed_rate',
                    value: e.target.value,
                  },
                );
              }}
            />
            <span className={style.checkmark} />
            <span className={style.label}>
              Fix rate
            </span>
          </label>
          <label className={style.fixAndFee} htmlFor="Fee">
            <input
              type="checkbox"
              id="Fee"
              name="Fee"
              checked={checkedFee}
              value={!checkedFee}
              onChange={(e) => {
                setCheckedFee((prev) => !prev);
                dispatch(
                  {
                    field: 'fee_paid_by_user',
                    value: e.target.value,
                  },
                );
              }}
            />
            <span className={style.checkmark} />
            <span className={style.label}>
              Fee paid by user
            </span>
          </label>
          <label className={style.fixAndFee} htmlFor="Commission">
            <input
              type="checkbox"
              id="Commission"
              name="Commission"
              checked={checkedCommission}
              value={!checkedCommission}
              onChange={(e) => {
                setCheckedCommission((prev) => !prev);
                dispatch(
                  {
                    field: 'commission_paid_by_user',
                    value: e.target.value,
                  },
                );
              }}
            />
            <span className={style.checkmark} />
            <span className={style.label}>
              Commission paid by user
            </span>
          </label>
        </div>
        <div className={style.buttons}>
          <Button onClick={() => { invoice(); setOpen(false); }} style={{ backgroundColor: '#65B567', color: '#fff' }}>Create invoice link</Button>
          <button className={style.cancel} type="button" onClick={() => setOpen(false)}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
