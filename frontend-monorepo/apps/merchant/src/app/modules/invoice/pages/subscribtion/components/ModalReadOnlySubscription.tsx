import {FC} from 'react';
import {ZionModal} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import SubscriptionTableModal from './SubscriptionTableModal';
import {useTranslation} from 'react-i18next';
import {itemListLabel} from '../core/constant';


export interface IModalReadOnlySubscription {
  setIsOpen: (value: boolean) => void,
  isOpen: boolean
}

const ModalReadOnlySubscription:FC<IModalReadOnlySubscription> = ({ setIsOpen, isOpen }) => {
  const { t } = useTranslation();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} minWidth="800px">
      <Typography variant="xLarge">
        {t('analytics.subscription.create.title')}
      </Typography>
      <Box>
        <Box display="flex" gap={5} alignItems="center" lineHeight={2.5} paddingLeft={10}>
          <Box display="flex" flexDirection="column">
            {itemListLabel.map((item,index) => <Typography variant="small" color="gray" key={index}>{(t(item.label))}</Typography>)}
          </Box>
          <Box display="flex" flexDirection="column">
            {itemListLabel.map((item,index) => <Typography variant="smallSemiBold" key={index}>{item.value}</Typography>)}
          </Box>
        </Box>
        <Box mt={2} sx={{ maxHeight: '200px', overflow: 'auto', height: '500px' }}>
          <SubscriptionTableModal />
        </Box>
        <Button variant="contained">
          {t('analytics.subscription.editSubscription')}
        </Button>
      </Box>
    </ZionModal>
  )
}

export default ModalReadOnlySubscription;
