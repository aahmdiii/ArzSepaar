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
            value={inputValues.ip_address__icontains}
            onChange={(e) => handleInputChange('ip_address__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="User"
            value={inputValues.user}
            onChange={(e) => handleInputChange('user', e.target.value)}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
