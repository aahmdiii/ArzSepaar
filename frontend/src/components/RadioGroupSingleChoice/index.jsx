import React, { useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import styles from './index.module.scss';
import { shopsApi } from '../../services/_shops';

export default function RadioGroupSingleChoice({
  list,
  defaultChecked,
  currencyId,
  field,
  currencyName,
  currencies,
  setCurrencyComList,
  statusCurrency,
}) {
  // eslint-disable-next-line consistent-return
  const [state, setState] = useState();
  function isChecked(item, status) {
    if (status === false) {
      return item === 'Shop';
    }
    if (status === true) {
      return item === 'Client';
    }
    return false;
  }

  const { mutate: updateCurrencies, isLoading: loading } = shopsApi.useUpdateCurrencies();

  const updatePaidUser = (id, status, statusField, item) => {
    setState(item);
    updateCurrencies(
      {
        id,
        [statusField]: !status,
      },
      {
        onSuccess: () => {
          const updatedCurrencies = currencies.data.map((currency) => {
            if (currency.id === id) {
              if (field === 'commission_paid_by_user') {
                return {
                  ...currency,
                  commission_paid_by_user: !currency.commission_paid_by_user,
                };
              }
              return {
                ...currency,
                fee_paid_by_user: !currency.fee_paid_by_user,
              };
            }
            return currency;
          });
          setCurrencyComList(updatedCurrencies);
        },
      },
    );
  };

  return (
    list.map((item) => (
      <label
        key={`${currencyId}-${field}-${item}-radio-option`}
        className={styles.container}
        htmlFor={`${currencyName}_${field}_${item}`}
      >
        <input
          type="radio"
          name={`${currencyId}-${field}`}
          checked={isChecked(item, defaultChecked)}
          value={item}
          id={`${currencyName}_${field}_${item}`}
          onChange={
            () => {
              updatePaidUser(currencyId, defaultChecked, statusCurrency, item);
            }
          }
        />
        {
          loading && item === state
            ? (
              <Box
                sx={{
                  position: 'absolute',
                  left: '4px',
                }}
              >
                <CircularProgress color="success" size={18} />
              </Box>
            ) : (
              <span className={styles.checkmark} />
            )
        }
        {item}
      </label>
    ))
  );
}
