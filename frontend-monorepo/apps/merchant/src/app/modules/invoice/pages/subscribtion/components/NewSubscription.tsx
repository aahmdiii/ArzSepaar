import {FC} from 'react';
import Box from '@mui/material/Box';
import ArrowLeft from '@new-zion/assets/svg/arrow-left.svg';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import {ZionBaseCard, ZionCheckbox, ZionSelect} from '@new-zion/theme-ui';
import TextField from '@mui/material/TextField';
import {payCurrency} from '@merchant/src/app/modules/invoice/pages/subscribtion/core/constant';
import Button from '@mui/material/Button';
import {useNavigate} from 'react-router-dom';
import SubscriptionTitle from '@merchant/src/app/modules/invoice/pages/subscribtion/components/SubscriptionTitle';
import {useTranslation} from 'react-i18next';

export interface IFieldSubscription {
  title: string,
  placeholder: string
}

export const FieldSubscription:FC<IFieldSubscription> = ({title, placeholder}) => {
  return (
    <Box>
      <SubscriptionTitle title={title} />
      <TextField placeholder={placeholder} />
    </Box>
  )
}

const NewSubscription:FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  return (
    <Box mt={3} mb={5}>
      <Box display="flex" pb={2} sx={{ cursor: 'pointer' }} onClick={() => navigate('/invoice-tools/subscriptions')}>
        <SvgIcon>
          <ArrowLeft />
        </SvgIcon>
        <Typography variant="largeBold">
            Subscriptions
        </Typography>
      </Box>
      <Divider />
      <Box mt={2}>
        <ZionBaseCard
          title='analytics.subscription.create.title'
          description="analytics.subscription.create.describe"
          moreDescription={t('analytics.subscription.moreDescribe')}
          isLine={false}
        >
          <Box padding={3} display="flex" flexDirection="column" gap={2} width={{ lg: '40%', xs: '100%' }}>
            <FieldSubscription title={t('global.orderId')} placeholder="Please Enter"/>
            <FieldSubscription title={t('global.orderDescription')} placeholder="Please Enter"/>
            <Box>
              <SubscriptionTitle title="Pay currency" />
              <ZionSelect options={payCurrency} value='1' callback={() => console.log('pol')} />
            </Box>
            <FieldSubscription title={`${t('global.price')} (USD)`} placeholder="Please Enter"/>
            <Box>
              <SubscriptionTitle title="Frequency" />
              <ZionSelect options={payCurrency} value='1' callback={() => console.log('pol')} />
            </Box>
            <FieldSubscription title={t('analytics.subscription.create.emailSubject')} placeholder="Please Enter"/>
            <FieldSubscription title={t('analytics.subscription.create.addEmail')} placeholder="Please Enter"/>
            <Box>
              <SubscriptionTitle title={t('analytics.subscription.create.startDate')} />
              <Typography>
                {t('analytics.subscription.create.startDateDescribe')}
              </Typography>
              <Box width={{ lg: '50%', xs: '100%' }} display="flex" gap={3}>
                <ZionSelect isDisable={true} options={payCurrency} value='1' callback={() => console.log('res')} />
                <ZionCheckbox variant="outlined" callback={() => console.log('reds')} label={t('analytics.subscription.create.inviteNow')} />
              </Box>
            </Box>
            <Box display="flex" gap={2}>
              <Button variant="contained">
                {t('analytics.subscription.create.createSubscription')}
              </Button>
              <Button variant="text" onClick={() => navigate('/invoice-tools/subscriptions')}>
                {t('global.cancel')}
              </Button>
            </Box>
          </Box>
        </ZionBaseCard>
      </Box>
    </Box>
  )
}

export default NewSubscription;
