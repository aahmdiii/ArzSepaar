import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import {listConversion} from '../../../core/constant';

const Conversion = () => {
  return (
    <Box>
      <FilterSection/>
      <TableSection listConversion={listConversion}/>
    </Box>
  );
}

export default Conversion;
