import Box from '@mui/material/Box';
import React, {FC, ReactNode, useState} from 'react';
import {FilterContainer, TableList, ZionBaseCard, ZionModal} from '@new-zion/theme-ui';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import {IHeaderCell} from '../../../../../../../libs/theme/ui/src/lib/table-list/model';
import {useTranslation} from 'react-i18next';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import BtcIcon from '@new-zion/assets/svg/btc.svg';
import EthIcon from '@new-zion/assets/svg/eth.svg';
import EyeIcon from '@new-zion/assets/svg/eye.svg';
import {useNavigate} from 'react-router-dom';

export interface IGridContainer {
  children: ReactNode,
}

export const GridContainer:FC<IGridContainer> = ({ children }) => {
  return (
    <Grid item xs={12} sm={12} md={6} lg={6} xl={4}>
      {children}
    </Grid>
  )
}
const Wallet:FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isOpen , setIsOpen] = useState<boolean>(false);
  // this below state I use for example. I will remove this below code next pr
  const [informationModal, setInformationModal] = useState<any>();
  const headerTable:IHeaderCell[] = [
    {
      id: '1',
      label: t('global.reference'),
      textAlign: 'center',
    },
    {
      id: '2',
      label: t('global.orderId'),
      textAlign: 'center',
    },
    {
      id: '3',
      label: t('global.amount'),
      textAlign: 'center',
    },
    {
      id: '4',
      label: t('global.invoiceLink'),
      textAlign: 'center',
    },
    {
      id: '5',
      label: t('global.createdAt'),
      textAlign: 'center',
    },
    {
      id: '6',
      label: t('global.action'),
      textAlign: 'center',
    },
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
    },
  ];
  return (
    <Box display="flex" flexDirection="column" gap={4} mb={8} mt={2}>
      <ZionBaseCard
        isImage={true}
        title={t('invoiceTools.createInvoiceLink')}
        labelButton={t('global.create')}
        description={t('invoiceTools.createInvoiceLinkDescription')}
        callBack={() => navigate('/invoice-tools/payment-link')}
      >
        <Box>
          <FilterContainer fileName="Report-invoice">
            <Box display="flex" gap={2} flexWrap='wrap'>
              <Grid container spacing={2}>
                <GridContainer>
                  <TextField placeholder={t('global.reference')} />
                </GridContainer>
                <GridContainer>
                  <TextField placeholder={t('global.orderId')} />
                </GridContainer>
                <Grid item xs={12} sm={12} md={12} lg={12} xl={3}>
                  <TextField placeholder="Reference" />
                </Grid>
              </Grid>
            </Box>
          </FilterContainer>
        </Box>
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
              <TableCell align="center">{row.sum} $</TableCell>
              <TableCell align="center">{row.sum} $</TableCell>
              <TableCell align="center">{row.sum} $</TableCell>
              <TableCell align="center">{row.sum} $</TableCell>
              <TableCell align="center" onClick={() => {
                setIsOpen(true);
                setInformationModal(row)
              }}>
                <SvgIcon sx={{ width: '20 px', height: '20px' }}>
                  <EyeIcon />
                </SvgIcon>
              </TableCell>
            </TableRow>
          ))}
          <ZionModal setIsOpen={setIsOpen} isOpen={isOpen}>
            <span>{informationModal?.sum}</span>
            <div>
              <span>qwerty</span>
            </div>
          </ZionModal>
        </TableList>
      </ZionBaseCard>
    </Box>
  )
}

export default Wallet;
