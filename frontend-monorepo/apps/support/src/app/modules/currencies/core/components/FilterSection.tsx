import { FC } from 'react';
import { FilterContainer } from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import { IGridSection } from '../model';

export const GridSection: FC<IGridSection> = ({ children }) => {
  return (
    <Grid item xs={12} xl={4}>
      {children}
    </Grid>
  );
};
const FilterSection = () => {
  return (
    <FilterContainer fileName="currency" isExport={false}>
      <Grid container gap={1}>
        <GridSection>
          <TextField placeholder="name" />
        </GridSection>
        <Grid item xs={7} xl={3}>
          <TextField placeholder="date picker" />
        </Grid>
      </Grid>
    </FilterContainer>
  );
};

export default FilterSection;
