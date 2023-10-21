import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '@support/src/app/modules/users/core/model';

export const GridSection:FC<IGridSection> = ({children}) => {
  return (
    <Grid xs={12} lg={12} xl={4}>
      {children}
    </Grid>
  );
}

export const LEVEL = [
  { value: '0', label: 'Level' },
  { value: '1', label: 'Level 1' },
];
const FilterSection = () => {
  return (
    <FilterContainer fileName='user'>
      <Grid container gap={1}>
        <GridSection>
          <TextField placeholder="Email" />
        </GridSection>
        <GridSection>
          <ZionSelect options={LEVEL} value="level" callback={(e) => console.log(e)} />
        </GridSection>
        <Grid xs={7} lg={7} xl={3}>
          <TextField placeholder="date picker" />
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
