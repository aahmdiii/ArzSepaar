import Box from '@mui/material/Box';
import FilterSection from './components/FilterSection';
import TableSection from './components/TableSection';
import {listWithdrawal} from '../../../core/constant';

const Withdrawal = () => {
  return (
    <Box>
      <FilterSection />
      <TableSection listWithdrawal={listWithdrawal}/>
    </Box>
  );
}

export default Withdrawal;
