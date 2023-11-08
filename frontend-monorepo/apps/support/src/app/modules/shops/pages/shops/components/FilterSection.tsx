import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '../../../core/model';
import {status} from '../../../core/constant';
import {IFilter} from '../../../core/model';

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
  owner,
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
            placeholder="Name"
            value={inputValues.name__icontains}
            onChange={(e) => handleInputChange('name__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Email"
            value={inputValues.owner__email__icontains}
            onChange={(e) => handleInputChange('owner__email__icontains', e.target.value)}
          />
        </GridSection>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.active}
            callback={(e) => handleInputChange('active', e)}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Owner"
            value={inputValues.owner}
            onChange={(e) => handleInputChange('owner', e.target.value)}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
