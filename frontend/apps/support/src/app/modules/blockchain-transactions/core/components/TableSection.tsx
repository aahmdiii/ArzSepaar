import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import TooltipDate from '@support/core/components/tooltip';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import { IListTransaction } from '../../core/model';
import { headerTable, headerTableMobile } from '../../core/constant';
import moment from 'moment/moment';
import separator from '../../../../../../../../libs/theme/ui/src/lib/separator';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {useNavigate} from 'react-router-dom';
import { getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

type TransactionProps = {
  list?: IListTransaction[];
};
const TableSection: FC<TransactionProps> = ({ list }) => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateText = (text: string | number | undefined) => {
    if (typeof text === 'string' || typeof text === 'number') {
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

  return (
    <TableList headerCells={dataTableLabel()}>
      {list ? (
        list.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateText(getFormattedCurrencyLabel(item))}
            </TableCell>
            <TableCell align="center" size="small">
              {validateText(separator(item.amount))}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateText(separator(item.fee))}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {item.type.toLowerCase()}
            </TableCell>
            <TableCell align="center" size="small">
              <TooltipDate
                tooltipText={item.created_at}
                mainText={moment(new Date(item.created_at).toISOString()).format(
                'D MMM YYYY, hh:mma'
                )}
              />
            </TableCell>
            <TableCell align="center" size="small">
              <SvgIcon onClick={() => navigate(`/blockchain-transactions/${item.id}`)} sx={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}>
                <EyeIcon />
              </SvgIcon>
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
