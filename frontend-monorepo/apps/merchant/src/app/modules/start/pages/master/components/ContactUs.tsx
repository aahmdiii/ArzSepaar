import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import SvgIcon from '@mui/material/SvgIcon';
import { colors } from '@new-zion/theme-ui';
import { contactsList } from '@merchant/app/modules/start/core/constant/contactUs';
import { IconContainer } from '@merchant/app/modules/start/core/style/master';
import Button from '@mui/material/Button';

const ContactUs = () => {
  return (
    <Stack
      border={`1px solid ${colors.secondary['800']}`}
      borderRadius={'8px'}
      gap={'20px'}
    >
      <Stack padding={'20px 20px 0'} gap={'9px'}>
        <Typography variant={'h2'} fontWeight={700} color={'tertiary.600'}>
          Contact us
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          Do you need help? Contact us by email, messenger or send us a request
          and we will call you back
        </Typography>
      </Stack>
      <Divider />
      <Box
        display={'flex'}
        flexDirection={{ lg: 'row', md: 'column', xs: 'column' }}
        alignItems={{ lg: 'center', md: 'none' }}
        padding={'0 20px 20px'}
        gap={'20px'}
      >
        <Stack width={'65%'} gap={'20px'}>
          <Typography variant={'largeBold'} color={'tertiary.600'}>
            Send request
          </Typography>
          <Stack gap={'10px'}>
            <TextField placeholder={'your name'} />
            <TextField placeholder={'Phone number'} />
            <Box width={128} height={42} mb={'20px'}>
              <Button
                sx={{ background: '#09BA69 !important' }}
                variant={'contained'}
                disabled
              >
                Send
              </Button>
            </Box>
          </Stack>
        </Stack>
        <Divider orientation="vertical" variant="middle" flexItem />
        <Stack width={'35%'}>
          <Typography variant={'largeBold'} color={'tertiary.600'}>
            Other options
          </Typography>
          <List>
            {contactsList.map((item, index) => (
              <ListItem key={index}>
                <Box display={'flex'} alignItems={'center'} gap={'10px'}>
                  <IconContainer>
                    <SvgIcon
                      sx={{
                        width: 20,
                        height: 'auto',
                      }}
                    >
                      {item.icon}
                    </SvgIcon>
                  </IconContainer>
                  <Typography
                    variant={'smallMedium'}
                    color={'primary.contrastText'}
                  >
                    {item.title}
                  </Typography>
                </Box>
              </ListItem>
            ))}
          </List>
        </Stack>
      </Box>
    </Stack>
  );
};

export default ContactUs;
