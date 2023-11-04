import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IFilter, IGridSection} from '../model';
import {status} from '../constant';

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
      <Grid container gap={1}>
        <GridSection>
          <TextField
            placeholder="Email"
            value={inputValues.email__icontains}
            onChange={(e) => handleInputChange('email__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Fisrt name"
            value={inputValues.first_name__icontains}
            onChange={(e) => handleInputChange('first_name__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Last name"
            value={inputValues.last_name__icontains}
            onChange={(e) => handleInputChange('last_name__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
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
