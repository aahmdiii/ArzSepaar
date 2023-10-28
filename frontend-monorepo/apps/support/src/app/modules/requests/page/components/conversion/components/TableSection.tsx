import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import {
  headerTableConversion,
  headerTableMobileConversion,
} from '../../../../core/constant';
import { IConversion } from '../../../../core/model';

export type ListConversion = {
  listConversion?: IConversion[],
}
const TableSection: FC<ListConversion> = ({ listConversion }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    if (isMobile) {
      return headerTableMobileConversion;
    }
    return headerTableConversion;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listConversion ? (
        listConversion.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount_from}
            </TableCell>
            <TableCell align="center" size="small">
              {item.amount_to}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.created_at)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.status)}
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

export default TableSection;
