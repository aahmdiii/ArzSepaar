import React, { FC, useEffect, useState } from 'react';
import {
  DateSelect,
  FilterContainer,
  ZionSelect
} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { type } from '../../core/constant';
import { IFilter } from '../../core/model';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import AcceptedDatePicker from '@support/core/components/accepted-date-picker/AcceptedDatePicker';
import ResetDatePicker from '@support/core/components/reset-date-picker/ResetDatePicker';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';
import { mock } from '@support/core/constant/Mock';
import {ICurrenciesItem, IOptionItemSelectBox} from '@merchant/app/modules/transactions/core/model';
import {transactionApi} from '@support/app/modules/blockchain-transactions/core/service';
import { useMutation } from '@tanstack/react-query';
import { getFormattedNonFiatCurrencies } from 'libs/utils/currencyUtils';

const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  datePickerState,
  setDatePickerState
}) => {
  const [currencyList, setCurrencyList] = useState<IOptionItemSelectBox[]>([]);

  const { mutate: getCurrencies } = useMutation(
    transactionApi.useGetCurrenciesShop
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
            placeholder="Transaction hash"
            value={inputValues.transaction_hash}
            onChange={(e) =>
              HandleInputChange({ field: 'transaction_hash', value: e.target.value, setInputValues, inputValues })
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={type}
            value={inputValues.type}
            callback={(e) => HandleInputChange({ field: 'type', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop"
            value={
              inputValues.transaction_request__preliminary_transaction__shop
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'transaction_request__preliminary_transaction__shop',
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
            placeholder="Shop owner email"
            value={
              inputValues.transaction_request__preliminary_transaction__shop
            }
            onChange={(e) =>
              HandleInputChange(
                {
                  field: 'transaction_request__preliminary_transaction__shop__owner__email__icontains',
                  value: e.target.value,
                  setInputValues,
                  inputValues
                }
              )
            }
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={mock}
            value={inputValues.transaction_request__preliminary_transaction__shop__mock}
            callback={(e) => HandleInputChange({
              field: 'transaction_request__preliminary_transaction__shop__mock',
              value: e,
              setInputValues,
              inputValues
            })}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={currencyList}
            value={inputValues.currency__name}
            callback={(e) => HandleInputChange({
              field: 'currency__name',
              value: e,
              setInputValues,
              inputValues
            })}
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
