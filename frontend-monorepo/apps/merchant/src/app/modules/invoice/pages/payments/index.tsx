import React, {FC} from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {ContentPage} from '../../core/style';
import {ZionCheckbox, ZionSelect} from '@new-zion/theme-ui'
import {useNavigate} from 'react-router-dom';
import {selectOptions} from '../../core/constant';
const Payments:FC = () => {
  const navigate = useNavigate();

  const { t } = useTranslation();
  return (
    <ContentPage mt={2}>
      <Box padding="20px" display="flex" flexDirection="column">
        <Typography variant="xLarge" mb="10px">{t('invoiceTools.createInvoice.newInvoice')}</Typography>
        <Typography variant="smallMedium" width="80%" sx={{ lineHeight: '25px' }}>
          {t('invoiceTools.createInvoice.newInvoiceLinkDescribe')}
          <Typography variant="smallMediumSemiBold" color="primary.main">
            &nbsp;
            {t('invoiceTools.createInvoice.newInvoiceLinkDescribeQuestion')}
          </Typography>
        </Typography>
        <Typography variant="largeBold" mt="30px">
          {t('global.chooseCryptocurrency')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <ZionSelect value="currency1" options={selectOptions} callback={() => console.log('red')} />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('global.amount')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField placeholder="123" />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('global.orderId')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <TextField placeholder="123" />
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('invoiceTools.createInvoice.orderDescription')}
        </Typography>
        <Box mt="10px" sx={{ width: { xs: '100%', lg: '55%', md: '85%' } }}>
          <Box display="flex" alignItems="center" minWidth="100%" >
            <TextField
              variant="outlined"
              placeholder={t('invoiceTools.createInvoice.placeholderDescription')}
              multiline
              rows={5}
            />
          </Box>
        </Box>
        <Typography variant="largeBold" mt="20px">
          {t('invoiceTools.createInvoice.rateTitle')}
        </Typography>
        <Box display="flex" flexDirection="column" mt="10px">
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
          <Button variant="text" type="button" onClick={() => navigate('/invoice-tools/invoice')}>
            <Typography variant="smallMedium">{t('global.cancel')}</Typography>
          </Button>
        </Box>
      </Box>
    </ContentPage>
  );
}

export default Payments;
