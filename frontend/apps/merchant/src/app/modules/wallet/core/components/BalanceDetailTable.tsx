import Box from '@mui/material/Box';
import { MainContainer, TableList } from '@new-zion/theme-ui';
import currencyInfo from '@merchant/core/constant/curency-info';
import {
  headerTable,
  IIDetailTable,
} from '@merchant/app/modules/wallet/core/constant';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';
import SkeletonTable from '@merchant/app/modules/wallet/core/components/SkeletonTable';
import { useTranslation } from 'react-i18next';
import React, { FC } from 'react';
import { ZionColor } from '@mui/material/styles/createPalette';
import Divider from '@mui/material/Divider';
import { Separator } from '@new-zion/theme-ui';
import { PercentBox, ZionWrapper } from '@merchant/core/styles';
import { getFormattedNonFiatCurrencies } from 'libs/utils';
import { useMemo } from 'react';
export interface IBalanceDetailTable {
  dataTable: IIDetailTable[];
  isLoading: boolean;
}

const BalanceDetailTable: FC<IBalanceDetailTable> = ({
  dataTable,
  isLoading,
}) => {
  const { t } = useTranslation();
  const formattedDataTable = useMemo(() => getFormattedNonFiatCurrencies(dataTable), [dataTable]);
  return (
    <Box width={{ lg: '100%' }}>
      <MainContainer>
        <Box padding="20px" display="flex" flexDirection="column">
          <Typography
            variant="xLarge"
            // @ts-ignore
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
          >
            {t('global.availableBalance')}
          </Typography>
          <Typography
            variant="smallMedium"
            color={(theme) =>
              (theme.palette.primary as ZionColor)['contrastText']
            }
            sx={{ opacity: '0.6' }}
          >
            {t('wallet.availableBalanceText')}
          </Typography>
        </Box>
        <Divider />
        <TableList headerCells={headerTable}>
          {isLoading ? (
            <SkeletonTable />
          ) : formattedDataTable.length === 0 ? (
            <Box textAlign="left" padding="0 0 20px 20px">
              <Typography
                variant="xMedium"
                color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
              >
                {t('global.NoDataYet')}
              </Typography>
            </Box>
          ) : (
            <>
              {formattedDataTable.map((row) => (
                <TableRow key={row.currency_name}>
                  <TableCell>
                    <Box display="flex" alignItems={'center'} gap={2}>
                      <Box>
                        <img
                          style={{ width: '20px', height: '20px' }}
                          src={row.currency_name ? currencyInfo[row.currency_name]?.img : ''}
                          alt={row.label}
                        />
                      </Box>
                      <Typography variant="xxSmallMedium">
                        {row.label}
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
                          currency={row?.currency_name ?? ''}
                        />
                      </ZionWrapper>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="xxSmallSemiBold">
                      <br />
                      {Separator(row.balance)}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </>
          )}
        </TableList>
      </MainContainer>
    </Box>
  );
};

export default BalanceDetailTable;