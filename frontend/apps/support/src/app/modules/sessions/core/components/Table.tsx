import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-arzsepaar/theme-ui';
import { headerTable } from '../constant';
import { IListSession } from '../model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import TooltipDate from '@support/core/components/tooltip';

type SessionProps = {
  listSession?: IListSession[];
};
const TableSection: FC<SessionProps> = ({ listSession }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTable;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listSession ? (
        listSession.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.ip_address)}
            </TableCell>
            <TableCell align="center" size="small">
              <TooltipDate
                tooltipText={item.created_at}
                mainText={moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              />
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={2} />
      ) : (
        <TableRowsLoader rowsNum={10} column={2} />
      )}
    </TableList>
  );
};

export default TableSection;
