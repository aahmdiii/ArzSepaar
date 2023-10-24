import {FC} from 'react';
import {TableList, ZionBaseCard} from '@new-zion/theme-ui';
import TableCell from '@mui/material/TableCell';
import {headerTableCommissionsSettings, TableCommissionTableCell} from '../constant';
import SvgIcon from '@mui/material/SvgIcon';
import Box from '@mui/material/Box';
import {FormControlLabelPaymentTab, TableRowCommission} from '../style';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import {useTranslation} from 'react-i18next';


const TableCommission:FC = () => {
  const { t } = useTranslation();
  return (
    <ZionBaseCard
      title={t('settings.payments.commission')}
      description={t('settings.payments.commissionDescription')}
      moreDescription={t('settings.payments.moreCommissionDescription')}
      isLine={true}
    >
      <TableList headerCells={headerTableCommissionsSettings}>
        {TableCommissionTableCell.map((row) => (
          <TableRowCommission key={row.currencyName}>
            <TableCell align="left" sx={{ p: 0 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <SvgIcon>
                  {row.currencyLogo}
                </SvgIcon>
                {row.currencyName}
              </Box>
            </TableCell>
            <TableCell align="center">
              <RadioGroup
                value='male'
              >
                <Box display="flex" justifyContent="center">
                  <FormControlLabelPaymentTab value="female" control={<Radio />} label="Shop" />
                  <FormControlLabelPaymentTab value="male" control={<Radio />} label="Client" />
                </Box>
              </RadioGroup>
            </TableCell>
            <TableCell align="right">
              <RadioGroup
                value='female'
              >
                <Box display="flex" justifyContent="end">
                  <FormControlLabelPaymentTab value="female" control={<Radio />} label="Shop" />
                  <FormControlLabelPaymentTab value="male" control={<Radio />} label="Client" />
                </Box>
              </RadioGroup>
            </TableCell>
          </TableRowCommission>
        ))}
      </TableList>
    </ZionBaseCard>
  )
}

export default TableCommission;
