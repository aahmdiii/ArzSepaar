import React, { useEffect, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import style from './index.module.scss';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';
import { createInvoice, getCurrencies } from '../../../apis';
import SearchBox from '../../../components/SearchBox';
import CheckBox from '../../../components/CheckBox';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import Error from '../../../components/Error';

export default function CreateInvoice({ setOpen }) {
  const [currencies, setCurrencies] = useState();
  const reducer = (state, action) => ({ ...state, [action.field]: action.value });
  const [items, dispatch] = useReducer(reducer, {});
  const [checkedFix, setCheckedFix] = useState(false);
  const [checkedFee, setCheckedFee] = useState(false);
  const [checkedCommission, setCheckedCommission] = useState(false);
  const [locked, setLock] = useState(false);
  const { t } = useTranslation();
  const InvoiceNotify = (title = 'New invoice added', status = true) => toast(title, {
    icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
  });
  const getCurrenciesData = () => {
    getCurrencies().then((res) => {
      const coins = res.map((prev) => ({ ...prev, value: prev.name }));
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
      dispatch(
        {
          field: 'fixed_rate',
          value: !checkedFix,
        },
      );
      setCheckedFix(!checkedFix);
    }
  }, [checkedFee]);
  function invoice() {
    if (locked) return;
    createInvoice(items).then((res) => {
      if (res?.status === 200) {
        InvoiceNotify(`${t('massage.New invoice link was successfully created')}`);
        setLock(false);
        setOpen(false);
        return;
      } InvoiceNotify(<Error errorData={res.data} />, false);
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
          <CheckBox
            onChange={(e) => {
              setCheckedFix(e.target.checked);
              dispatch(
                {
                  field: 'fixed_rate',
                  value: e.target.checked,
                },
              );
            }}
            label="Fix rate"
            checked={checkedFix}
          />
          <CheckBox
            onChange={(e) => {
              setCheckedFee(e.target.checked);
              dispatch(
                {
                  field: 'fee_paid_by_user',
                  value: e.target.checked,
                },
              );
            }}
            label="Fee paid by user"
            checked={checkedFee}
          />
          <CheckBox
            onChange={(e) => {
              setCheckedCommission(e.target.checked);
              dispatch(
                {
                  field: 'commission_paid_by_user',
                  value: e.target.checked,
                },
              );
            }}
            label="Commission paid by user"
            checked={checkedCommission}
          />
        </div>
        <div className={style.buttons}>
          <Button variant="contained" color="greenBtn" onClick={() => { invoice(); }}>
            Create invoice link
          </Button>
          <Button variant="text" type="button" onClick={() => setOpen(false)}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

CreateInvoice.propTypes = {
  setOpen: PropTypes.func,
};

CreateInvoice.defaultProps = {
  setOpen: () => {},
};
