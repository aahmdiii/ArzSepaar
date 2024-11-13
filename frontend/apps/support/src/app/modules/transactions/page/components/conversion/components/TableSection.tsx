import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import {TableRowsLoader, TableList, Separator} from '@new-zion/theme-ui';
import {
  headerTableConversion,
  headerTableMobileConversion,
} from '../../../../core/constant';
import { IConversion } from '../../../../core/model';
import moment from 'moment';
import { colorStatus } from '@support/core/constant/color';
import Typography from '@mui/material/Typography';
import TooltipDate from '@support/core/components/tooltip';
import SvgIcon from '@mui/material/SvgIcon';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {useNavigate} from 'react-router-dom';
import { getDestinationFormattedCurrencyLabel, getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

export type ListConversion = {
  listConversion?: IConversion[];
};
const TableSection: FC<ListConversion> = ({ listConversion }) => {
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
              {Separator(item.amount)} {getFormattedCurrencyLabel(item)} 
            </TableCell>
            <TableCell align="center" size="small">
            {console.log(item)}
              {Separator(item.converted_amount)} {getDestinationFormattedCurrencyLabel(item)}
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
              <TooltipDate
                tooltipText={item.created_at}
                mainText={moment(new Date(item.created_at).toISOString()).format(
                  'D MMM YYYY, hh:mma'
                )}
              />
            </TableCell>
            <TableCell align="center" size="small">
              <SvgIcon onClick={() => navigate(`/transactions/conversions/${item.id}`)} sx={{ width: '20 px', height: '20px', opacity: '0.6', cursor: 'pointer' }}>
                <EyeIcon />
              </SvgIcon>
            </TableCell>
          </TableRow>
        ))
      ) : isMobile ? (
        <TableRowsLoader rowsNum={10} column={4} />
      ) : (
        <TableRowsLoader rowsNum={10} column={7} />
      )}
    </TableList>
  );
};

export default TableSection;
