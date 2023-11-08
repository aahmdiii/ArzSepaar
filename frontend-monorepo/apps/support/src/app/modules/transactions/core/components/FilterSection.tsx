import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '../../core/model';
import {type} from '../../core/constant';
import {IFilter} from '../../core/model';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid item xs={12} xl={3.5}>
      {children}
    </Grid>
  );
}

const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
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
            placeholder="Transaction hash"
            value={inputValues.transaction_hash}
            onChange={(e) => handleInputChange('transaction_hash', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={type}
            value={inputValues.type}
            callback={(e) => handleInputChange('type', e)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop"
            value={inputValues.transaction_request__preliminary_transaction__shop}
            onChange={(e) => handleInputChange('transaction_request__preliminary_transaction__shop', e.target.value)}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
