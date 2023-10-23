import {FC} from 'react';
import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {IGridSection} from '../../core/model';
import {level} from '../../core/constant';

export const GridSection: FC<IGridSection> = ({children}) => {
  return (
    <Grid xs={12} lg={12} xl={3.5}>
      {children}
    </Grid>
  );
}

const FilterSection = () => {
  return (
    <FilterContainer isExport={false} fileName='transaction'>
      <Grid container gap={1.5}>
        <GridSection>
          <TextField placeholder="Store id"/>
        </GridSection>
        <GridSection>
          <TextField placeholder="Transaction id "/>
        </GridSection>
        <GridSection>
          <ZionSelect options={level} value="0" callback={(e) => console.log(e)}/>
        </GridSection>
        <GridSection>
          <ZionSelect options={level} value="0" callback={(e) => console.log(e)}/>
        </GridSection>
        <GridSection>
          <ZionSelect options={level} value="0" callback={(e) => console.log(e)}/>
        </GridSection>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
