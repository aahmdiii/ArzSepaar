import {status} from '../constant';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {FC} from 'react';
import {IFilter} from '../model';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';

const FilterSection: FC<IFilter> = ({
  setInputValues,
  inputValues,
  apply,
  isLoading,
  closeFilter,
  totalCount,
  isLine,
}) => {
  return (
    <FilterContainer
      isExport={false}
      apply={apply}
      isLoading={isLoading}
      closeFilter={closeFilter}
      totalCount={totalCount}
      isLine={isLine}
    >
      <Grid container gap={1}>
        <GridSection>
          <ZionSelect
            options={status}
            value={inputValues.status}
            callback={(e) => HandleInputChange({ field: 'status', value: e, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="address"
            value={inputValues.address__icontains}
            onChange={(e) => HandleInputChange({ field: 'address__icontains', value: e.target.value, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="Shop"
            value={inputValues.shop}
            onChange={(e) => HandleInputChange({ field: 'shop', value: e.target.value, setInputValues, inputValues })}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
