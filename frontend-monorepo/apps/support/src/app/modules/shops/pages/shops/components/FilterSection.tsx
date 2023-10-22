import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '@support/src/app/modules/shops/core/model';
import {level} from '@support/src/app/modules/shops/core/constant';

export const GridSection:FC<IGridSection> = ({children}) => {
  return (
    <Grid xs={12} lg={12} xl={4}>
      {children}
    </Grid>
  );
}


const FilterSection = () => {
  return (
    <FilterContainer fileName='user'>
      <Grid container gap={1}>
        <GridSection>
          <TextField placeholder="Email" />
        </GridSection>
        <GridSection>
          <ZionSelect options={level} value="level" callback={(e) => console.log(e)} />
        </GridSection>
        <Grid xs={7} lg={7} xl={3}>
          <TextField placeholder="date picker" />
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
