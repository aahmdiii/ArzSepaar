import Box from '@mui/material/Box';
import {WidgetCard, ZionBaseCard} from '@new-zion/theme-ui';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import RightArrowIcon from '@new-zion/assets/svg/arrow-right.svg'
import SvgIcon from '@mui/material/SvgIcon';
import {BalanceContainer, WalletWidgetContainer} from '@merchant/src/app/modules/wallet/core/style';
import {TableList} from '@new-zion/theme-ui';
import {IHeaderCell} from '../../../../../../../libs/theme/ui/src/lib/table-list/model';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import {useTranslation} from 'react-i18next';
const Wallet = () => {
  const { t } = useTranslation();
  const headerTable:IHeaderCell[] = [
    {
      id: '1',
      label: t('global.headerCurrency'),
      textAlign: 'left',
    },
    {
      id: '2',
      label: t('global.sum'),
      textAlign: 'right',
    }
  ];

  const rows = [
    {
      currency: 'BTC',
      icon: <BtcIcon />,
      sum: '10'
    },
    {
      currency: 'Eth',
      icon: <EthIcon />,
      sum: '10'
    }
  ];
  return (
    <Box  display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <WalletWidgetContainer>
        <Box sx={{ width: { lg: '50%', md: '100%' }}}>
          <WidgetCard title={t('wallet.estimated')} >
            <Box display="flex" flexDirection="column" justifyContent="space-between" height="88px">
              <Typography variant="xLarge">
                    0 $
              </Typography>
              <Box>
                <Button variant="outlined" size="small">
                  {t('global.withdrawal')}
                  <SvgIcon sx={{ width: '15px', ml:0.5 }}>
                    <RightArrowIcon />
                  </SvgIcon>
                </Button>
              </Box>
            </Box>
          </WidgetCard>
        </Box>
        <Box sx={{ width: { lg: '50%', md: '100%' }}}>
          <WidgetCard title={t('global.autoConvert')} >
            <Box display="flex" flexDirection="column" justifyContent="space-between" height="88px">
              <Typography variant="xxSmallMedium">
                {t('wallet.autoConvertText')}
              </Typography>
              <Box>
                <Button variant="outlined" size="small">
                  {t('global.setting')}
                  <SvgIcon sx={{ width: '15px', ml:0.5 }}>
                    <RightArrowIcon />
                  </SvgIcon>
                </Button>
              </Box>
            </Box>
          </WidgetCard>
        </Box>
      </WalletWidgetContainer>
      <Box>
        <BalanceContainer variant="outlined">
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography>
                {t('wallet.balanceConversions')}
              </Typography>
              <Typography>
                {t('wallet.balanceConversionsText')}
              </Typography>
            </Box>
            <Box>
              <Button variant="outlined">
                {t('global.convert')}
              </Button>
            </Box>
          </Box>
        </BalanceContainer>
      </Box>
      <Box>
        <ZionBaseCard isImage={false} title={t('global.availableBalance')} description={t('wallet.availableBalanceText')} >
          <TableList headerCells={headerTable} >
            {rows.map((row) => (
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
    </Box>
  )
};

export default Wallet;
