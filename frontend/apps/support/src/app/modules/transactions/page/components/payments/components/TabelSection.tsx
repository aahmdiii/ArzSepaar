import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import Link from '@mui/material/Link';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList, Separator } from '@new-zion/theme-ui';
import {
  headerTablePayment,
  headerTableMobilePayment,
} from '../../../../core/constant';
import { IListPayment } from '../../../../core/model';
import moment from 'moment/moment';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';
import TooltipDate from '@support/core/components/tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import { useNavigate } from 'react-router-dom';
import { getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

export type PaymentProps = {
  listPayment?: IListPayment[];
};
const TableSection: FC<PaymentProps> = ({ listPayment }) => {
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
      return headerTableMobilePayment;
    }
    return headerTablePayment;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listPayment ? (
        listPayment.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.reference)}
            </TableCell>
            <TableCell align="center" size="small">
              {validateString(Separator(item.amount))} {getFormattedCurrencyLabel(item)}
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              {validateString(item.shop_name)} ({item.owner_email})
            </TableCell>
            <TableCell
              align="center"
              size="small"
              sx={{ display: isMobile ? 'none' : 'table-cell' }}
            >
              <TooltipDate
                tooltipText={item.created_at}
                mainText={moment(
                  new Date(item.created_at).toISOString()
                ).format('D MMM YYYY, hh:mma')}
              />
            </TableCell>
            <TableCell align="center" size="small">
              <Typography
                variant="xxSmallMedium"
                color={colorStatus[item.status.toLowerCase()]}
              >
                {item.status.toLowerCase()}
              </Typography>
            </TableCell>
            <TableCell align="center" size="small">
              <Link href={`/transactions/payments/${item.id}`}>
                <SvgIcon
                  sx={{
                    width: '20 px',
                    height: '20px',
                    opacity: '0.6',
                    cursor: 'pointer',
                  }}
                >
                  <EyeIcon />
                </SvgIcon>
              </Link>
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
