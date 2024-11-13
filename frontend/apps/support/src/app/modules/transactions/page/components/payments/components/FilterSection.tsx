import React, { FC, useState, useEffect } from 'react';
import {
  DateSelect,
  FilterContainer, ZionMultiSelect,
  ZionSelect
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IFilterPayment } from '../../../../core/model';
import {
  FeePaidByUser,
  FixRate,
  status,
  typePayment,
} from '../../../../core/constant';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';
import {mock} from '@support/core/constant/Mock';
import {ICurrenciesItem, IOptionItemSelectBox} from '@merchant/app/modules/transactions/core/model';
import {requestApi} from '@support/app/modules/transactions/core/service';
import { useMutation } from '@tanstack/react-query';
import { getFormattedCurrencyLabel, getFormattedNonFiatCurrencies } from 'libs/utils/currencyUtils';

const FilterSection: FC<IFilterPayment> = ({
  closeFilter,
  totalCount,
  isLoading,
  inputValues,
  setInputValues,
  apply,
  datePickerState,
  setDatePickerState
}) => {
  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);

  const { mutate: getCurrencies } = useMutation(
    requestApi.useGetCurrenciesShop
  );

  useEffect(() => {
    getCurrencies(
      undefined,
      {
        onSuccess: ({ data }) => {
          const nonFiatCurrencyList = getFormattedNonFiatCurrencies(data.results);
          const listItem: IOptionItemSelectBox[] = [
            { label: 'All currencies', value: '' },
            ...nonFiatCurrencyList.map((item) => ({            
              label: item.label,
              value: item.coin_code,
            }))
          ];
          
          setCurrencyList(listItem);
        },
      }
    );
  }, []);

  const handleStatusChange = (newStatus:any) => {
    // @ts-ignore
    setInputValues((prev) => ({
      ...prev,
      status__in: newStatus,
    }));
  }

  return (
    <FilterContainer
      isExport={false}
      apply={apply}
      isLoading={isLoading}
      closeFilter={closeFilter}
      totalCount={totalCount}
    >
      <Grid container gap={1.5}>
        <GridSection>
          <TextField
            placeholder="Reference"
            value={inputValues.reference__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'reference__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop owner email"
            value={inputValues.preliminary_transaction__shop__owner__email__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'preliminary_transaction__shop__owner__email__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop name "
            value={inputValues.preliminary_transaction__shop__name__icontains}
            onChange={(e) =>
              HandleInputChange({ field: 'preliminary_transaction__shop__name__icontains', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Wallet address"
            value={inputValues.wallet__address}
            onChange={(e) =>
              HandleInputChange({ field: 'wallet__address', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Transaction hash"
            value={inputValues.transactions__transaction_hash__icontains}
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'transactions__transaction_hash__icontains',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Invoice id"
            value={inputValues.preliminary_transaction}
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'preliminary_transaction',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop ID"
            value={
              inputValues.preliminary_transaction__shop
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'preliminary_transaction__shop',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Order ID"
            value={
              inputValues.order_id__icontains
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'order_id__icontains',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <ZionMultiSelect options={status} selectedStatus={inputValues.status__in} setSelectedStatus={handleStatusChange} />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={currencyList}
            value={inputValues.currency__name}
            callback={(e) => HandleInputChange({ field: 'currency__name', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={typePayment}
            value={inputValues.type}
            callback={(e) => HandleInputChange({ field: 'type', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={FixRate}
            value={inputValues.fixed_rate}
            callback={(e) => HandleInputChange({ field: 'fixed_rate', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={FeePaidByUser}
            value={inputValues.fee_paid_by_user}
            callback={(e) => HandleInputChange({ field: 'fee_paid_by_user', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={mock}
            value={inputValues.preliminary_transaction__shop__mock}
            callback={(e) => HandleInputChange({ field: 'preliminary_transaction__shop__mock', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <DateSelect
            applySelectDatePicker={() => AcceptedDatePicker(setInputValues, datePickerState, inputValues)}
            resetSelectDatePicker={() => ResetDatePicker(setInputValues, datePickerState, inputValues)}
            setDatePicker={setDatePickerState}
            datePickerVal={datePickerState}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
