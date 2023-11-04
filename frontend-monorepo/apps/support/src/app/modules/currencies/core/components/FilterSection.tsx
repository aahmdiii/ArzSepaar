import {FC} from 'react';
import {FilterContainer} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {IGridSection, IFilter} from '../model';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};
const FilterSection: FC<IFilter> = ({
  inputValues,
  setInputValues,
  totalCount,
  closeFilter,
  isLoading,
  apply,
}) => {
  const handleInputChange = (field: string, value: string) => {
    setInputValues({...inputValues, [field]: value});
  };
  return (
    <FilterContainer
      isExport={false}
      isLoading={isLoading}
      closeFilter={closeFilter}
      apply={apply}
      totalCount={totalCount}
    >
      <Grid container gap={1}>
        <GridSection>
          <TextField
            placeholder="name"
            value={inputValues.name__icontains}
            onChange={(e) => handleInputChange('name__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="network"
            value={inputValues.network}
            onChange={(e) => handleInputChange('network', e.target.value)}
          />
        </GridSection>
        <Grid item xs={7} xl={3}>
          <TextField placeholder="date picker"/>
        </Grid>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
