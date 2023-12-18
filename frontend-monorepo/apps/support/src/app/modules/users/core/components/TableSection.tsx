import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, ActionsTable } from '@new-zion/theme-ui';
import { IUserList } from '../model';
import moment from 'moment/moment';
import { headerTable, headerTableMobile } from '../constant';
import Box from '@mui/material/Box';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';

export type Props = {
  list?: IUserList[];
};
const TableSection: FC<Props> = ({ list }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string) => {
    if (text && text !== '') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMobile) {
      return headerTableMobile;
    }
    return headerTable;
  };

  const generateActions = (id: string) => {
    return [
      {
        label: 'Details',
        link: '/users/' + id,
      },
      {
        label: 'Shops',
        link: '/shops?owner=' + id,
      },
      {
        label: 'Sessions',
        link: '/sessions?user=' + id,
      },
    ];
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.first_name)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.last_name)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(item.email)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[item.status.toLowerCase()]}
              >
                {item.status.toLowerCase()}
              </Typography>
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {isMobile ? (
                <Box>
                  {moment(new Date(item.date_joined).toISOString()).format(
                    'D MMM YYYY'
                  )}
                </Box>
              ) : (
                <Box>
                  {moment(new Date(item.date_joined).toISOString()).format(
                    'D MMM YYYY, hh:mma'
                  )}
                </Box>
              )}
            </TableCell>
            <TableCell align="center" size="small">
              <ActionsTable list={generateActions(item.id)} />
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={6} />
      )}
    </TableList>
  );
};

export default TableSection;
