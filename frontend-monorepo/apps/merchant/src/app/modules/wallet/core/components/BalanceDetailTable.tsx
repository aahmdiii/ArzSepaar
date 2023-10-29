import Box from '@mui/material/Box';
import {CurrencyInfo, TableList, ZionBaseCard} from '@new-zion/theme-ui';
import {
  headerTable,
  IIDetailTable,
} from '@merchant/app/modules/wallet/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import SkeletonTable from '@merchant/app/modules/wallet/core/components/SkeletonTable';
import { useTranslation } from 'react-i18next';
import { FC } from 'react';

export interface IBalanceDetailTable {
  dataTable: IIDetailTable[];
}

const BalanceDetailTable: FC<IBalanceDetailTable> = ({ dataTable }) => {
  const { t } = useTranslation();
  return (
    <>
      <Box width={{ lg: '100%' }}>
        <ZionBaseCard title={t('global.availableBalance')} description={t('wallet.availableBalanceText')} >
          <TableList headerCells={headerTable} >
            {dataTable.length > 0 ? (
              <>
                {dataTable.map((row) => (
                  <TableRow>
                    <TableCell>
                      <Box display="flex" gap={1}>
                        <SvgIcon>
                          {CurrencyInfo[row.currency_name] && CurrencyInfo[row.currency_name].img}
                          {row.icon}
                        </SvgIcon>
                        <Typography>
                          {row.currency_name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">{row.balance} $</TableCell>
                  </TableRow>
                ))}
              </>
            ) : (
              <SkeletonTable/>
            ) }

          </TableList>
        </ZionBaseCard>
      </Box>
    </>
  )
}

export default BalanceDetailTable;
