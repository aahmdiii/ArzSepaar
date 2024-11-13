import React, { FC } from 'react';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { TableRowsLoader, TableList } from '@new-zion/theme-ui';
import { headerTableWallet } from '../constant';
import { IListWallet } from '../model';
import moment from 'moment/moment';
import Box from '@mui/material/Box';
import TooltipDate from '@support/core/components/tooltip';
import { getFormattedCurrencyLabel } from 'libs/utils/currencyUtils';

type WalletProps = {
  listWallet?: IListWallet[];
  setWalletsData: (data: IListWallet[] | undefined) => void;
};

const TableSection: FC<WalletProps> = ({ listWallet, setWalletsData }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const validateString = (text: string | undefined) => {
    if (typeof text === 'string') {
      return text;
    }
    return '-';
  };
  const dataTableLabel = () => {
    return headerTableWallet;
  };

  return (
    <TableList headerCells={dataTableLabel()}>
      {listWallet ? (
        listWallet.map((item) => (
          <TableRow key={item.id}>
            <TableCell align="center" size="small">
              {validateString(item.address)}
            </TableCell>
            <TableCell align="center" size="small">
              {getFormattedCurrencyLabel(item)}
            </TableCell>
            <TableCell align="center" size="small">
              {item.shop_name} ({item.owner_email})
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
        <TableRowsLoader rowsNum={10} column={3} />
      ) : (
        <TableRowsLoader rowsNum={10} column={4} />
      )}
    </TableList>
  );
};

export default TableSection;
