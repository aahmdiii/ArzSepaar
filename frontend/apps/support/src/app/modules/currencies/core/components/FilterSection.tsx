import {FC} from 'react';
import {FilterContainer} from '@new-arzsepaar/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import {IFilter} from '../model';
import HandleInputChange from '@support/core/components/handle-input-change/HandleInputChange';
import { GridSection } from '@support/core/components/grid-section-filter/GridSectionFilter';

const FilterSection: FC<IFilter> = ({
  inputValues,
  setInputValues,
  totalCount,
  closeFilter,
  isLoading,
  apply,
}) => {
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
            onChange={(e) => HandleInputChange({ field: 'name__icontains', value: e.target.value, setInputValues, inputValues })}
          />
        </GridSection>
        <GridSection>
          <TextField
            placeholder="network"
            value={inputValues.network__name__icontains}
            onChange={(e) => HandleInputChange({
             field: 'network__name__icontains',
              value: e
              .target.value,
              setInputValues,
              inputValues
            })}
          />
        </GridSection>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
