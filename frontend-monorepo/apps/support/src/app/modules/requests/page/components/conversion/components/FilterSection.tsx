import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '../../../../core/model';
import {statusOption} from '../../../../../../../core/constant/Status';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid xs={12} lg={12} xl={3.5}>
      {children}
    </Grid>
  );
}


const FilterSection = () => {
  return (
    <FilterContainer isExport={false} fileName='conversion'>
      <Grid container gap={1}>
        <GridSection>
          <ZionSelect options={statusOption} value="level" callback={(e) => console.log(e)}/>
        </GridSection>
        <GridSection>
          <TextField placeholder="Currency From"/>
        </GridSection>
        <GridSection>
          <TextField placeholder="Currency To"/>
        </GridSection>
        <Grid xs={7} lg={7} xl={3}>
          <TextField placeholder="date picker"/>
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
