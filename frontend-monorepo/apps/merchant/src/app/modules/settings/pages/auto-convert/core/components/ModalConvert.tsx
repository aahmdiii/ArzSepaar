import {FC} from 'react';
import {Search, ZionModal, ZionSelect} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {currencySelect} from '../constant';
import TableCurrency from '../components/TableCurrency';
import {useTranslation} from 'react-i18next';


const ModalConvert:FC<any> = ({ setIsOpen, isOpen }) => {
  const { t } = useTranslation();
  return (
    <ZionModal setIsOpen={setIsOpen} isOpen={isOpen} maxWidth="1000px">
      <Box display="flex" flexDirection="column" lineHeight={2}>
        <Typography variant="xLarge">
          {t('settings.autoConvert.modal.title')}
        </Typography>
        <Typography variant="smallMedium">
          {t('settings.autoConvert.modal.describe')}
        </Typography>
        <Typography variant="largeBold">
          {t('settings.autoConvert.modal.labelSelectBox')}
        </Typography>
        <Box width={{ lg: '20%', xs: '100%' }} my={1}>
          <ZionSelect options={currencySelect} value='BNB' callback={(e) => console.log(e)} />
        </Box>
        <Typography variant="largeBold">
          {t('settings.autoConvert.modal.labelInput')}
        </Typography>
        <Box width={{ lg: '50%', xs: '100%' }}>
          <Search placeholder="BTC, ETC, USDT..." />
        </Box>
      </Box>
      <Box mt={2}>
        <TableCurrency />
      </Box>
    </ZionModal>
  )
}

export default ModalConvert;
