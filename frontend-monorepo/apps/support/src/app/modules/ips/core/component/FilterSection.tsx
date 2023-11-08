import {status} from '../constant';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {FC} from 'react';
import {IFilter} from '../model';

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
        <Grid item xs={12} xl={3}>
          <ZionSelect
            options={status}
            value={inputValues.status}
            callback={(e) => handleInputChange('status', e)}
          />
        </Grid>
        <Grid item xs={12} xl={3}>
          <TextField
            placeholder="address"
            value={inputValues.address__icontains}
            onChange={(e) => handleInputChange('address__icontains', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} xl={3}>
          <TextField
            placeholder="Shop"
            value={inputValues.shop}
            onChange={(e) => handleInputChange('shop', e.target.value)}
          />
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
