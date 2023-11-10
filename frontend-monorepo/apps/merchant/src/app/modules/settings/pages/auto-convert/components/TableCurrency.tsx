import {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import {CurrencyInfo, ZionCheckbox} from '@new-zion/theme-ui';
import {TableRowSettingsPage} from '@merchant/app/modules/settings/core/style';
import {ITableCurrency} from '@merchant/app/modules/settings/core/model';

const TableCurrency:FC<ITableCurrency> = ({ listCurrency, changeAutoConvertStatus }) => {
  return (
    <>
      {listCurrency.map((row) => (
        <TableRowSettingsPage key={row.currency_id}>
          <TableCell align="left" sx={{ p: 0 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <SvgIcon>
                {CurrencyInfo[row.currency_name].img}
              </SvgIcon>
              {row.currency_name}
            </Box>
          </TableCell>
          <TableCell align="right">
            <ZionCheckbox
              isChecked={row.auto_convert}
              variant="outlined"
              callback={(event) => changeAutoConvertStatus(event, row)}
              value={row.auto_convert}
            />
          </TableCell>
        </TableRowSettingsPage>
      ))}
    </>
  )
}

export default TableCurrency;
