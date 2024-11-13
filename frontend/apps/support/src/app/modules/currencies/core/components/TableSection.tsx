import { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import {TableRowsLoader, TableList, Separator} from '@new-zion/theme-ui';
import { headerTable, headerTableMobile } from '../constant';
import { ICurrencies } from '../model';
import moment from 'moment';
import TooltipDate from '@support/core/components/tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {useNavigate} from 'react-router-dom';
import { getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

type ListCurrencies = {
  listCurrencies?: ICurrencies[];
};
const TableSection: FC<ListCurrencies> = ({ listCurrencies }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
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
      {listCurrencies ? (
        listCurrencies.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {getFormattedCurrencyLabel(item)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.network)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(Separator(item.price))}
            </TableCell>
            <TableCell align="center" size="small">
              {Separator(item.fee)}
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
              <SvgIcon onClick={() => navigate(`/currencies/${item.id}`)} sx={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}>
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
