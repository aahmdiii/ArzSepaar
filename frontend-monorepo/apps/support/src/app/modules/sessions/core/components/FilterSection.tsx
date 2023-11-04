import {FC} from 'react';
import {FilterContainer} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IFilter, IGridSection} from '../model';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
}
const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  totalCount,
  closeFilter,
}) => {
  const handleInputChange = (field: string, value: string) => {
    setInputValues({...inputValues, [field]: value});
  };
  return (
    <FilterContainer
      isExport={false}
      apply={apply}
      isLoading={isLoading}
      totalCount={totalCount}
      closeFilter={closeFilter}
    >
      <Grid container gap={1}>
        <GridSection>
          <TextField
            placeholder="IP"
            value={inputValues.ip_address}
            onChange={(e) => handleInputChange('ip_address', e.target.value)}
          />
        </GridSection>
        <Grid item xs={7} xl={3}>
          <TextField placeholder="date picker"/>
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
