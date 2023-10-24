import {FC} from 'react';
import {ZionBaseCard, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TableCommission from '@merchant/src/app/modules/settings/pages/payments/core/components/TableCommission';
import {ISelectBoxCard} from './core/model';
import {optionsSelect} from './core/constant';
import {useTranslation} from 'react-i18next';


export const SelectBoxCard:FC<ISelectBoxCard> = ({ title, optionsSelect, callback, description }) => {
  return (
    <Box mb={2}>
      <Typography variant="largeBold">{title}</Typography>
      <Box width={{ lg: '30%', xs: '100%' }} my={1}>
        <ZionSelect options={optionsSelect} value="1" callback={callback} />
      </Box>
      <Typography variant="xxSmallBold" color="GrayText">{description}</Typography>
    </Box>
  )
}

const Payments:FC = () => {
  const { t } = useTranslation();
  return (
    <>
      <ZionBaseCard title={t('settings.payments.title')} description={t('settings.payments.description')} moreDescription={t('settings.payments.moreDescription')}>
        <Box paddingX={3} paddingTop={3}>
          <Box display="flex" flexDirection="column">
            <SelectBoxCard title={t('settings.payments.paymentMarkup')} description={t('settings.payments.paymentMarkupDescription')} callback={(event) => console.log(event)} optionsSelect={optionsSelect} />
            <SelectBoxCard title={t('settings.payments.paymentCovering')} description={t('settings.payments.paymentCoveringDescription')} callback={(event) => console.log(event)} optionsSelect={optionsSelect} />
          </Box>
        </Box>
      </ZionBaseCard>
      <TableCommission />
    </>
  )
}

export default Payments
