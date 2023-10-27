import {FC} from 'react';
import {BoxMultiPercentage} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import TableCurrency from './core/components/TableCurrency';
import {percentList} from './core/constant';


const CurrencyStatistics:FC = () => {
  return (
    <>
      <Box p={3}>
        <BoxMultiPercentage data={percentList} />
      </Box>
      <TableCurrency />
    </>
  )
}

export default CurrencyStatistics;
