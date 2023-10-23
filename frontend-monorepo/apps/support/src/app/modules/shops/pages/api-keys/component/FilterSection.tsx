import {FilterContainer} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';

const FilterSection = () => {
  return (
    <FilterContainer isExport={false} fileName='user'>
      <Grid container gap={1}>
        <Grid xs={7} lg={7} xl={3}>
          <TextField placeholder="date picker" />
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
