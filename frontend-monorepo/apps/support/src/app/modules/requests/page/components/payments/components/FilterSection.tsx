import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IFilterPayment, IGridSection} from '../../../../core/model';
import {FeePaidByUser, FixRate, level, status, typePayment} from '../../../../core/constant';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid item xs={12} xl={3.5}>
      {children}
    </Grid>
  );
}

const FilterSection: FC<IFilterPayment> = ({
  closeFilter,
  totalCount,
  isLoading,
  inputValues,
  setInputValues,
  apply,
}) => {
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({...inputValues, [field]: value});
  };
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
            onChange={(e) => handleInputChange('reference__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Order ID"
            value={inputValues.order_id__icontains}
            onChange={(e) => handleInputChange('order_id__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Transaction hash"
            value={inputValues.transactions__transaction_hash__icontains}
            onChange={(e) => handleInputChange('transactions__transaction_hash__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={typePayment}
            value={inputValues.type}
            callback={(e) => handleInputChange('type', e)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={FixRate}
            value={inputValues.fixed_rate}
            callback={(e) => handleInputChange('fixed_rate', e)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={FeePaidByUser}
            value={inputValues.fee_paid_by_user}
            callback={(e) => handleInputChange('fee_paid_by_user', e)}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
