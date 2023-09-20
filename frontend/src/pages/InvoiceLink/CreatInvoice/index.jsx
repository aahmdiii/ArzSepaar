import React, { useEffect, useReducer, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Typography,
  CircularProgress,
  Box,
  TextField,
} from '@mui/material';
import PropTypes from 'prop-types';
import { toast } from 'react-toastify';
import DropDownMenu from '../../Panel/PanelContent/DropDownMenu';
import SearchBox from '../../../components/SearchBox';
import CheckBox from '../../../components/CheckBox';
import CompletedImg from '../../../media/png/check-mark.png';
import UnCompletedImg from '../../../media/png/uncheck-mark.png';
import { shopsApi } from '../../../services/_shops';
import { ContentPage } from '../../../components/Content';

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
    <ContentPage>
      <Box padding="20px" display="flex" flexDirection="column">
        <Typography variant="xLarge" color="grayText.primary" mb="10px">{t('invoiceTools.newInvoiceLink')}</Typography>
        <Typography variant="smallMedium" width="80%" sx={{ lineHeight: '25px' }}>
          {t('invoiceTools.createPaymentLink')}
          <Typography variant="smallMediumSemiBold" color="primary.main">
            &nbsp;
            {t('invoiceTools.howCreatePayment')}
          </Typography>
        </Typography>
        <Typography variant="largeBold" color="grayText.primary" mt="30px">
          {t('invoiceTools.ChooseCryptocurrency')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
          <DropDownMenu
            itemsList={currencies}
            selectedItem={items.currency}
            dispatch={dispatch}
            field="currency"
          />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('global.amount')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
          <SearchBox
            placeholder="123"
            dispatch={dispatch}
            field="amount"
            value={items.amount}
          />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('global.orderId')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
          <SearchBox
            placeholder="123"
            dispatch={dispatch}
            field="order_id"
            value={items.order_id}
          />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('invoiceTools.orderDescription')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '70%', lg: '55%', md: '55%' } }}>
          <Box sx={{ display: 'flex', minWidth: '100px', alignItems: 'center' }}>
            <TextField
              variant="outlined"
              placeholder={t('invoiceTools.describeOrder')}
              multiline
              maxRows={4}
              onChange={(e) => dispatch(
                {
                  field: 'order_description',
                  value: e.target.value,
                },
              )}
            />
          </Box>
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('invoiceTools.rateFeeSetting')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '10px',
          }}
        >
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
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="contained" color="greenBtn" onClick={() => { invoice(); }} disabled={generateLoading}>
            {
              generateLoading
                ? (
                  <CircularProgress color="inherit" size={25} />
                )
                : (
                  <Typography variant="smallMedium">{t('invoiceTools.createInvoiceLink')}</Typography>
                )
            }
          </Button>
          <Button variant="text" type="button" onClick={() => setOpen(false)}>
            <Typography variant="smallMedium">{t('global.cancel')}</Typography>
          </Button>
        </Box>
      </Box>
    </ContentPage>
  );
}

CreateInvoice.propTypes = {
  setOpen: PropTypes.func,
};

CreateInvoice.defaultProps = {
  setOpen: () => { },
};
