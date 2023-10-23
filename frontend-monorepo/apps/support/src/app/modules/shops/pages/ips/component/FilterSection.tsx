import {FilterContainer, ZionSelect} from '@new-zion/theme-ui';
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField';
import {statusOption} from '@support/src/core/constant/Status';

const FilterSection = () => {
  return (
    <FilterContainer isExport={false} fileName='shops'>
      <Grid container gap={1}>
        <Grid xs={7} lg={7} xl={3}>
          <TextField placeholder="address" />
        </Grid>
        <Grid xs={7} lg={7} xl={3}>
          <ZionSelect options={statusOption} value="Currency From" callback={(e) => console.log(e)} />
        </Grid>
      </Grid>
    </FilterContainer>
  );
}

export default FilterSection;
