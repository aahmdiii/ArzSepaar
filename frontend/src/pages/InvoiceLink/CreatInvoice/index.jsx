import React, { useEffect, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Typography,
  CircularProgress, Box,
} from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import style from './index.module.scss';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';
import SearchBox from '../../../components/SearchBox';
import CheckBox from '../../../components/CheckBox';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import { shopsApi } from '../../../services/_shops';

export default function CreateInvoice({ setOpen }) {
  const { t } = useTranslation();
  const [currencies, setCurrencies] = useState();
  const reducer = (state, action) => ({ ...state, [action.field]: action.value });
  const [items, dispatch] = useReducer(reducer, {
    fixed_rate: false,
    fee_paid_by_user: false,
    commission_paid_by_user: false,
  });
  const [checkedFix, setCheckedFix] = useState(false);
  const [checkedFee, setCheckedFee] = useState(false);
  const [checkedCommission, setCheckedCommission] = useState(false);
  const [locked, setLock] = useState(false);
  const InvoiceNotify = (title = 'New invoice added', status = true) => {
    if (status) {
      toast.success(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    } else {
      toast.error(title, {
        icon: <img src={status ? CompletedImg : UnCompletedImg} alt="checkMark" />,
      });
    }
  };

  const { mutate: getCurrencie, data: currencie } = shopsApi.useGetCurrencies();

  const getCurrenciesData = () => {
    getCurrencie();
  };
  useEffect(() => {
    getCurrenciesData();
  }, []);
  useEffect(() => {
    const coins = currencie?.data.map((prev) => ({ ...prev, value: prev.currency_name }));
    if (coins) coins.unshift({ id: 0, value: 'All currencies', code: null });
    setCurrencies(coins);
  }, [currencie]);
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
  const {
    mutate: generateCreatInvoice,
    isLoading: generateLoading,
  } = shopsApi.usePostGenerateInvoice();
  function invoice() {
    if (locked) return;
    generateCreatInvoice(
      items,
      {
        onSuccess: () => {
          InvoiceNotify(`${t('message.New invoice link was successfully created')}`);
          setLock(false);
          setOpen(false);
        },
        onError: (error) => {
          if (error.response.data.detail) {
            InvoiceNotify(error.response.data.detail, false);
          } else {
            Object.keys(error.response.data).forEach((key) => {
              InvoiceNotify(`${key}: ${error.response.data[key][0]}`, false);
            });
          }
          setLock(false);
        },
      },
    );
  }
  return (
    <div className={style.container}>
      <div className={style.wrapper}>
        <span className={style.new}>{t('invoiceTools.newInvoiceLink')}</span>
        <span className={style.text}>
          {t('invoiceTools.createPaymentLink')}
          <span>
            &nbsp;
            {t('invoiceTools.howCreatePayment')}
          </span>
        </span>
        <span className={style.choose}>
          {t('invoiceTools.ChooseCryptocurrency')}
        </span>
        <div className={style.dropdown}>
          <DropDownMenu
            itemsList={currencies}
            selectedItem={items.currency}
            dispatch={dispatch}
            field="currency"
          />
        </div>
        <span className={style.choose}>
          {t('global.amount')}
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
          {t('global.orderId')}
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
          {t('invoiceTools.orderDescription')}
        </span>
        <div className={style.dropdown}>
          <div className={style.describeSection}>
            <textarea
              placeholder={t('invoiceTools.describeOrder')}
              className={style.describe}
              defaultValue={items.description}
              onChange={(e) => dispatch(
                {
                  field: 'order_description',
                  value: e.target.value,
                },
              )}
            />
          </div>
        </div>
        <span className={style.choose}>
          {t('invoiceTools.rateFeeSetting')}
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
            label={t('invoiceTools.fixRate')}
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
            label={t('invoiceTools.feePaidUser')}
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
            label={t('invoiceTools.CommissionPaidUser')}
            checked={checkedCommission}
          />
        </div>
        <Box display="flex" gap={1}>
          <Button variant="contained" color="greenBtn" onClick={() => { invoice(); }} disabled={generateLoading}>
            {
              generateLoading
                ? (
                  <CircularProgress color="inherit" size={25} />
                )
                : (
                  <Typography>{t('invoiceTools.createInvoiceLink')}</Typography>
                )
            }
          </Button>
          <Button variant="text" type="button" onClick={() => setOpen(false)}>
            {t('global.cancel')}
          </Button>
        </Box>
      </div>
    </div>
  );
}

CreateInvoice.propTypes = {
  setOpen: PropTypes.func,
};

CreateInvoice.defaultProps = {
  setOpen: () => { },
};
