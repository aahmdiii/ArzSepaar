import Box from '@mui/material/Box';
import {TableList, ZionBaseCard} from '@new-zion/theme-ui';
import {headerTable, IIDetailTable} from '@merchant/src/app/modules/wallet/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {FC} from 'react';

export interface IBalanceDetailTable {
  dataTable: IIDetailTable[]
}

const BalanceDetailTable:FC<IBalanceDetailTable> = ({ dataTable }) => {
  const { t } = useTranslation();
  return (
    <>
      <Box>
        <ZionBaseCard isImage={false} title={t('global.availableBalance')} description={t('wallet.availableBalanceText')} >
          <TableList headerCells={headerTable} >
            {dataTable.map((row) => (
              <TableRow key={row.currency}>
                <TableCell>
                  <Box display="flex" gap={1}>
                    <SvgIcon>
                      {row.icon}
                    </SvgIcon>
                    <Typography>
                      {row.currency}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="right">{row.sum} $</TableCell>
              </TableRow>
            ))}
          </TableList>
        </ZionBaseCard>
      </Box>
    </>
  )
}

export default BalanceDetailTable;
