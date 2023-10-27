import {FC} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import {PercentBox, ZionWrapper} from '@merchant/src/app/modules/analytics/pages/currency-statistics/core/style';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import {headerList, itemListTable} from '../constant';

const TableCurrency:FC = () => {
  return (
    <TableList headerCells={headerList}>
      {itemListTable.map((row) => (
        <TableRow key={row.currency}>
          <TableCell align="left">
            {row.currency}
          </TableCell>
          <TableCell align="center">
            <Box display="flex" gap={4}>
              <Typography width='5%'>
                {row.percent}%
              </Typography>
              <ZionWrapper width="85%">
                <PercentBox percent={row.percent} currency={row.currency} />
              </ZionWrapper>
            </Box>
          </TableCell>
          <TableCell align="right">
            {row.sum}
            $
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  )
}

export default TableCurrency;
