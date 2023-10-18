import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {ContentPage} from '../core/style';
import {ZionCheckbox, ZionSelect} from '@new-zion/theme-ui'
import {useNavigate} from 'react-router-dom';

const Payments:FC<any> = () => {
  const navigate = useNavigate();
  const selectOptions = [
    {
      label: 'currency',
      value: 'currency1'
    },
    {
      label: 'currency',
      value: 'name'
    },
  ]
  const { t } = useTranslation();
  return (
    <ContentPage mt={2}>
      <Box padding="20px" display="flex" flexDirection="column">
        <Typography variant="xLarge" color="grayText.primary" mb="10px">{t('invoiceTools.createInvoice.newInvoice')}</Typography>
        <Typography variant="smallMedium" width="80%" sx={{ lineHeight: '25px' }}>
          {t('invoiceTools.createInvoice.newInvoiceLinkDescribe')}
          <Typography variant="smallMediumSemiBold" color="primary.main">
            &nbsp;
            {t('invoiceTools.createInvoice.newInvoiceLinkDescribeQuestion')}
          </Typography>
        </Typography>
        <Typography variant="largeBold" color="grayText.primary" mt="30px">
          {t('global.chooseCryptocurrency')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <ZionSelect value="currency1" options={selectOptions} callback={() => console.log('red')} />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('global.amount')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField placeholder="123" />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('global.orderId')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField placeholder="123" />
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('invoiceTools.createInvoice.orderDescription')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <Box sx={{ display: 'flex', minWidth: '100px', alignItems: 'center' }}>
            <TextField
              variant="outlined"
              placeholder={t('invoiceTools.createInvoice.placeholderDescription')}
              multiline
              rows={5}
            />
          </Box>
        </Box>
        <Typography variant="largeBold" color="grayText.primary" mt="20px">
          {t('invoiceTools.createInvoice.rateTitle')}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: '10px',
          }}
        >
          <ZionCheckbox
            callback={() => console.log('f')}
            variant='filled'
            label={t('global.fixRate')}
          />
          <ZionCheckbox
            callback={() => console.log('f')}
            variant='filled'
            label={t('global.feePaidUser')}
          />
          <ZionCheckbox
            callback={() => console.log('f')}
            variant='filled'
            label={t('global.commissionPaidUser')}
          />
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="contained" sx={{ color: 'white' }}>
            {t('invoiceTools.createInvoiceLink')}
          </Button>
          <Button variant="text" type="button" onClick={() => navigate('/invoice-tools')}>
            <Typography variant="smallMedium">{t('global.cancel')}</Typography>
          </Button>
        </Box>
      </Box>
    </ContentPage>
  );
}

export default Payments;
