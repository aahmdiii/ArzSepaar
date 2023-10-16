import Box from '@mui/material/Box';
import {FC, ReactNode} from 'react';
import Typography from '@mui/material/Typography';
import MessageIcon from '@new-zion/assets/svg/chat.svg';
import LightIcon from '@new-zion/assets/svg/lightning.svg';
import FireIcon from '@new-zion/assets/svg/fire.svg';
import DollorIcon from '@new-zion/assets/svg/dollar.svg'
import SvgIcon from '@mui/material/SvgIcon';
import {useTranslation} from 'react-i18next';

export interface IContainerCryptoItems {
  children: ReactNode
}

export const ContainerCryptoItems: FC<IContainerCryptoItems> = ({children}) => {
  return (
    <Box display="flex" alignItems="center" gap="4px">
      {children}
    </Box>
  )
}

export const CryptoItems: FC<any> = ({data}) => {
  const {t} = useTranslation();
  return (
    <Box display="flex" justifyContent="space-between" flexWrap='wrap' gap={1}>
      <ContainerCryptoItems>
        <SvgIcon>
          <DollorIcon/>
        </SvgIcon>
        <Box display="flex">
          <Typography variant="smallMediumSemiBold">
            50+
            &nbsp;
          </Typography>
          <Typography variant="smallMedium">
            {t('start.cryptocurrenciesAvailable')}
          </Typography>
        </Box>
      </ContainerCryptoItems>
      <ContainerCryptoItems>
        <SvgIcon>
          <FireIcon/>
        </SvgIcon>
        <Box display="flex">
          <Typography variant="smallMediumSemiBold">
            0.5%
            &nbsp;
          </Typography>
          <Typography variant="smallMedium">
            {t('start.commission')}
          </Typography>
        </Box>
      </ContainerCryptoItems>
      <ContainerCryptoItems>
        <SvgIcon>
          <LightIcon/>
        </SvgIcon>
        <Box display="flex">
          <Typography variant="smallMedium">
            {t('start.all')}
            &nbsp;
          </Typography>
          <Typography variant="smallMediumSemiBold">
            {t('start.useFull')}
            &nbsp;
          </Typography>
          <Typography>
            {t('start.youNeed')}
          </Typography>
        </Box>
      </ContainerCryptoItems>
      <ContainerCryptoItems>
        <SvgIcon>
          <MessageIcon/>
        </SvgIcon>
        <Box display="flex">
          <Typography variant="smallMedium">
            {t('start.personalManager')}
          </Typography>
          <Typography variant="smallMediumSemiBold">
            &nbsp;
            24/7
            &nbsp;
            {t('start.support')}
          </Typography>
        </Box>
      </ContainerCryptoItems>
    </Box>
  )
}


export default CryptoItems;
