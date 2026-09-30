import {FC} from 'react';
import TableCell from '@mui/material/TableCell';
import Box from '@mui/material/Box';
import { ArzSepaarCheckbox } from '@new-arzsepaar/theme-ui';
import { TableRowSettingsPage } from '@merchant/app/modules/settings/core/style';
import { ITableCurrency } from '@merchant/app/modules/settings/core/model';
import currencyInfo from '@merchant/core/constant/curency-info';

const TableCurrency: FC<ITableCurrency> = ({
  listCurrency,
  changeAutoConvertStatus,
}) => {
  return (
    <>
      {listCurrency.map((row) => (
        <TableRowSettingsPage key={row.id}>
          <TableCell align="left" sx={{ p: 0 }}>
            <Box display="flex" alignItems="center" gap={2}>
              <img src={currencyInfo[row.name]?.img} alt={row.label} />
              {row.label}
            </Box>
          </TableCell>
          <TableCell align="right">
            <ArzSepaarCheckbox
              isChecked={row.auto_convert}
              variant="outlined"
              callback={(event) => changeAutoConvertStatus(event, row)}
              value={row.auto_convert}
            />
          </TableCell>
        </TableRowSettingsPage>
      ))}
    </>
  );
};

export default TableCurrency;
