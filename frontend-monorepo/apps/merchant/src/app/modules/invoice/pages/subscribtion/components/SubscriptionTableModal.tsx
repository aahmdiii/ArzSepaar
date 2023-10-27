import {FC} from 'react';
import {TableList} from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Button from '@mui/material/Button';
import {headerList, itemListTable} from '../core/constant';

const SubscriptionTableModal:FC = () => {
  return (
    <TableList headerCells={headerList}>
      {itemListTable.map((row) => (
        <TableRow key={row.email} sx={{ padding: '10px !important' }}>
          <TableCell align="left" sx={{ padding: '10px !important' }}>
            {row.email}
          </TableCell>
          <TableCell align="center" sx={{ padding: '10px !important' }}>{row.status}</TableCell>
          <TableCell align="center" sx={{ padding: '10px !important' }}>
            <Button variant="outlined" color="error" size="small" sx={{ mt: 0 }}>
              {row.statusSub}
            </Button>
          </TableCell>
        </TableRow>
      ))}
    </TableList>
  )
}


export default SubscriptionTableModal;
