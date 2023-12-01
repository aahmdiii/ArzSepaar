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
import Percentage from '@new-zion/assets/svg/percentage.svg';

const Welcome = () => {
  return (
    <WelcomeContainer>
      <Stack width={'50%'} gap={'40px'}>
        <Stack gap={'10px'} padding={'20px 20px 0'}>
          <Box display={'flex'} alignItems={'center'} gap={'10px'}>
            <WelcomeTitle>Welcome to</WelcomeTitle>
            <WelcomeTitleZion color={'#09BA69'}>Zion</WelcomeTitleZion>
          </Box>
          <Stack>
            <Typography
              variant={'smallMedium'}
              color={'secondary.main'}
              lineHeight={'22px'}
            >
              Thank you for choosing Zion as your digital bank.
            </Typography>
            <Typography
              variant={'smallMedium'}
              color={'secondary.main'}
              lineHeight={'22px'}
            >
              Receiving payments with Zion will become much easier.
            </Typography>
          </Stack>
        </Stack>
        <Box>
          <List sx={{ display: 'flex', flexWrap: 'wrap' }}>
            {welcomeList.map((item, index) => (
              <WelcomeListItem key={index}>
                <Box>
                  <SvgIcon sx={{ width: 25, height: 25 }}>{item.icon}</SvgIcon>
                </Box>
                <Stack>
                  <Typography variant={'largeBold'} color={'secondary.main'}>
                    {item.title}
                  </Typography>
                  <Stack>
                    <Typography
                      variant={'xxSmallMedium'}
                      color={'secondary.main'}
                      sx={{ opacity: 0.6 }}
                    >
                      {item.description1}
                    </Typography>
                    <Typography
                      variant={'xxSmallMedium'}
                      color={'secondary.main'}
                      sx={{ opacity: 0.6 }}
                    >
                      {item.description2}
                    </Typography>
                  </Stack>
                </Stack>
              </WelcomeListItem>
            ))}
          </List>
        </Box>
      </Stack>
      <Box
        display={'flex'}
        alignItems={'center'}
        justifyContent={'center'}
        width={'50%'}
        position={'relative'}
      >
        {shapes.top}
        {shapes.rightTop}
        {shapes.left}
        {shapes.rightBottom}
        <Box display={'flex'} alignItems={'center'} justifyContent={'center'}>
          <img src={digitalBank} alt="digital bank" />
        </Box>
      </Box>
    </WelcomeContainer>
  );
};

export default Welcome;
