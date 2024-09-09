import { FC } from 'react';
import { Separator, TableList, TableRowsLoader } from '@new-zion/theme-ui';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import { PercentBox, ZionWrapper } from '@merchant/core/styles';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { headerList } from '../constant';
import { IDataPercentage } from '../../../../core/model';
import currencyInfo from '@merchant/core/constant/curency-info';
import { changeCoinCode } from '@new-zion/helper';

type IData = {
  data?: IDataPercentage[];
  isLoading: boolean;
};

const TableCurrency: FC<IData> = ({ data, isLoading }) => {
  return (
    <TableList headerCells={headerList}>
      {!isLoading ? (
        data?.map((row, index: number) => (
          <TableRow key={row.currency_name}>
            <TableCell align="left">
              <Box display="flex" alignItems="center">
                <img src={currencyInfo[data[index]?.currency_name]?.img} alt="" style={{  width: '24px', height: '24px', marginRight: '5px' }}/>
                <Typography variant="xxSmallMedium">
                  {changeCoinCode(row.coin_code)}
                  {row.network_token_standard && ` (${row.network_token_standard})`}
                </Typography>
              </Box>
            </TableCell>
            <TableCell align="center">
              <Box display="flex" alignItems="center" gap={4}>
                <Typography
                  variant="xxSmallSemiBold"
                  width="5%"
                  marginRight="8px"
                >
                  {row.percentage}%
                </Typography>
                <ZionWrapper width="85%">
                  <PercentBox
                    percent={row?.percentage}
                    currency={row?.currency_name}
                  />
                </ZionWrapper>
              </Box>
            </TableCell>
            <TableCell align="right">
              <Typography variant="xxSmallSemiBold">{Separator(row.amount)}$</Typography>
            </TableCell>
          </TableRow>
        ))
      ) : (
        <TableRowsLoader rowsNum={10} column={3} />
      )}
    </TableList>
  );
};

export default TableCurrency;
