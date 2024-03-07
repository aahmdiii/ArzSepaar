import Box from '@mui/material/Box';
import digitalBank from '@new-zion/assets/png/digital_anking.png';
import {
  WelcomeContainer,
  WelcomeListItem,
  WelcomeTitle,
  WelcomeTitleZion,
} from '@merchant/app/modules/start/core/style/master';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import List from '@mui/material/List';
import {
  shapes,
  welcomeList,
} from '@merchant/app/modules/start/core/constant/welcome';
import SvgIcon from '@mui/material/SvgIcon';
import {useTranslation} from 'react-i18next';
import {ZionColor} from '@mui/material/styles/createPalette';

const Welcome = () => {
  const {t} = useTranslation();

  return (
    <WelcomeContainer>
      <Stack width={{lg: '50%', xs: '100%'}} gap={'40px'}>
        <Stack gap={'10px'} padding={'20px 20px 0'}>
          <Box display={'flex'} flexWrap={'wrap'} alignItems={'center'} gap={'10px'}>
            <WelcomeTitle>{t('start.welcome')}</WelcomeTitle>
            <WelcomeTitleZion color={(theme) => (theme.palette.success as ZionColor)['main']}>{t('start.zion')}</WelcomeTitleZion>
          </Box>
          <Stack>
            <Typography
              variant={'smallMedium'}
              color={'secondary.main'}
              lineHeight={'22px'}
            >
              {t('start.textWelcome')}
            </Typography>
            <Typography
              variant={'smallMedium'}
              color={'secondary.main'}
              lineHeight={'22px'}
            >
              {t('start.receivingPayment')}
            </Typography>
          </Stack>
        </Stack>
        <Box>
          <List sx={{ display: 'flex', flexWrap: 'wrap' }}>
            {welcomeList.map((item, index) => (
              <WelcomeListItem key={index}>
                <img src={item.icon} width={'25px'} height={'25px'} alt={item.title}/>
                <Stack>
                  <Typography variant={'largeBold'} color={'secondary.main'}>
                    {t(item.title)}
                  </Typography>
                  <Stack>
                    <Typography
                      variant={'xxSmallMedium'}
                      color={'secondary.main'}
                      sx={{ opacity: 0.6 }}
                    >
                      {t(item.description1)}
                    </Typography>
                    <Typography
                      variant={'xxSmallMedium'}
                      color={'secondary.main'}
                      sx={{ opacity: 0.6 }}
                    >
                      {t(item.description2)}
                    </Typography>
                  </Stack>
                </Stack>
              </WelcomeListItem>
            ))}
          </List>
        </Box>
      </Stack>
      <Box
        alignItems={'center'}
        justifyContent={'center'}
        width={'50%'}
        position={'relative'}
        display={{lg: 'flex', xs: 'none'}}
      >
        {shapes.top}
        {shapes.rightTop}
        {shapes.left}
        {shapes.rightBottom}
        <Box display={{lg: 'block', xs: 'none'}}>
          <img src={digitalBank} alt="digital bank" />
        </Box>
      </Box>
    </WelcomeContainer>
  );
};

export default Welcome;
