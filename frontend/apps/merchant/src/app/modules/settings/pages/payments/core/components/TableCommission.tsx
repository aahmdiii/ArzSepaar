import { FC } from 'react';
import { currencyInfo, TableList, TableRowsLoader, ZionBaseCard } from '@new-zion/theme-ui';
import TableCell from '@mui/material/TableCell';
import { headerTableCommissionsSettings } from '../constant';
import Box from '@mui/material/Box';
import { FormControlLabelPaymentTab, TableRowCommission } from '../style';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import { useTranslation } from 'react-i18next';
import { ITableCommission } from '@merchant/app/modules/settings/core/model';


const TableCommission: FC<ITableCommission> = ({
                                                 changeNetworkVal,
                                                 changeServiceVal,
                                                 currenciesList,
                                                 isServiceLoading,
                                                 isNetworkLoading,
                                                 isLoadingTable,
                                                 disableChange
                                               }) => {
  const { t } = useTranslation();
  return (
    <ZionBaseCard
      title={t('settings.payments.commission')}
      description={t('settings.payments.commissionDescription')}
      moreDescription={t('settings.payments.moreCommissionDescription')}
      isLine={true}
    >
      <TableList headerCells={headerTableCommissionsSettings}>
        {currenciesList.map((row) => (
          <>
            {isLoadingTable ? (
              <TableRowsLoader rowsNum={10} column={3}/>
            ) : (
              <TableRowCommission key={row.id}>
                <TableCell align="left" sx={{ p: 0 }}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <img src={currencyInfo[row.name].img} alt="" style={{ width: '24px', height: '24px' }}/>
                    {row.name}
                  </Box>
                </TableCell>
                <TableCell align="center">
                  <RadioGroup>
                    <Box display="flex" justifyContent="center">
                      <RadioGroup
                        value={row.commission_paid_by_user}
                        onChange={(event) => changeServiceVal(row, event.target.value)}
                      >
                        <Box display="flex" justifyContent="center">
                          <FormControlLabelPaymentTab
                            value={false}
                            control={<Radio disabled={isServiceLoading || disableChange}/>}
                            label="Shop"
                          />
                          <FormControlLabelPaymentTab
                            value={true}
                            control={<Radio disabled={isServiceLoading || disableChange}/>}
                            label="Client"
                          />
                        </Box>
                      </RadioGroup>
                    </Box>
                  </RadioGroup>
                </TableCell>
                <TableCell align="right">
                  <RadioGroup
                    value={row.fee_paid_by_user}
                    onChange={(event) => changeNetworkVal(row, event.target.value)}
                  >
                    <Box display="flex" justifyContent="end">
                      <FormControlLabelPaymentTab value={false}
                                                  control={<Radio disabled={isNetworkLoading || disableChange}/>}
                                                  label="Shop"/>
                      <FormControlLabelPaymentTab value={true}
                                                  control={<Radio disabled={isNetworkLoading || disableChange}/>}
                                                  label="Client"/>
                    </Box>
                  </RadioGroup>
                </TableCell>
              </TableRowCommission>
            )}
          </>
        ))}
      </TableList>
    </ZionBaseCard>
  )
}

export default TableCommission;
