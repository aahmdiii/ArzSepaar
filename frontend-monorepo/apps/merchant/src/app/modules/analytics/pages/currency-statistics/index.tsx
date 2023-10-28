import {FC} from 'react';
import {MultiPercentage} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TableCurrency from './core/components/TableCurrency';
import {percentList} from './core/constant';


const CurrencyStatistics:FC = () => {
  return (
    <>
      <Box p={3}>
        <MultiPercentage data={percentList} />
      </Box>
      <TableCurrency />
    </>
  )
}

export default CurrencyStatistics;
