import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, Separator } from '@new-zion/theme-ui';
import { headerTableCommission } from '../../../core/constant';
import { ICurrenciesData } from '../../../core/model';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';

type CurrenciesList = {
  list?: ICurrenciesData[];
};
const TableCommission: FC<CurrenciesList> = ({ list }) => {
  console.log(list);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableCommission;
  };
  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.currency_name)}
            </TableCell>
            <TableCell align="center" size="small">
              {Separator(item.balance)}
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={
                  colorStatus[
                    item.commission_paid_by_user
                      ? 'active'
                      : 'inactive'.toLowerCase()
                  ]
                }
              >
                {item.commission_paid_by_user ? 'active' : 'inactive'}
              </Typography>
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={
                  colorStatus[
                    item.fee_paid_by_user ? 'active' : 'inactive'.toLowerCase()
                  ]
                }
              >
                {item.fee_paid_by_user ? 'active' : 'inactive'}
              </Typography>
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={
                  colorStatus[
                    item.auto_convert ? 'active' : 'inactive'.toLowerCase()
                  ]
                }
              >
                {item.auto_convert ? 'active' : 'inactive'}
              </Typography>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={5} />
      )}
    </TableList>
  );
};

export default TableCommission;
