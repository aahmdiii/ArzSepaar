import {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import {TableCommissionTableCell} from '../constant';
import {ZionCheckbox} from '@new-zion/theme-ui';
import {TableRowSettingsPage} from '@merchant/src/app/modules/settings/core/style';


const TableCurrency:FC = () => {
  return (
    <>
      {TableCommissionTableCell.map((row) => (
        <TableRowSettingsPage key={row.currencyName}>
          <TableCell align="left" sx={{ p: 0 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <SvgIcon>
                {row.currencyLogo}
              </SvgIcon>
              {row.currencyName}
            </Box>
          </TableCell>
          <TableCell align="right">
            <ZionCheckbox variant="outlined" callback={() => console.log('2')} />
          </TableCell>
        </TableRowSettingsPage>
      ))}
    </>
  )
}

export default TableCurrency;
