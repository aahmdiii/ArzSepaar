import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import SvgIcon from '@mui/material/SvgIcon';
import { colors } from '@new-zion/theme-ui';
import { contactsList } from '@merchant/core/components/contact-us/constant';
import {IconContainer} from '@merchant/core/components/contact-us/constant';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Link from '@mui/material/Link';
import {useTranslation} from 'react-i18next';
import {FC} from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme} from '@mui/material/styles';

type ContactUs ={
  title?: string;
  description?: string;
  callback: () => void;
  inputValue: {
    name: string;
    phone: string;
  };
  setInputValues: (value: { name: string; phone: string }) => void;
  isLoading?: boolean;
}
const ContactUs:FC<ContactUs> = ({title, description, callback, inputValue, setInputValues, isLoading }) => {
  const {t} = useTranslation();
  const handleInputChange = (field: string, value: string) => {
    setInputValues({ ...inputValue, [field]: value });
  };
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  return (
    <Stack
      border={`1px solid ${colors.secondary['800']}`}
      borderRadius={'8px'}
      gap={'20px'}
    >
      <Stack padding={'20px 20px 0'} gap={'9px'}>
        <Typography variant={'h2'} fontWeight={700} color={'tertiary.600'}>
          {title}
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          {description}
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
        <Stack width={{xs: '100%', lg: '65%'}} gap={'20px'}>
          <Typography variant={'largeBold'} color={'tertiary.600'}>
            {t('start.sendRequest')}
          </Typography>
          <Stack gap={'10px'}>
            <TextField
              placeholder={t('global.yourName')}
              value={inputValue.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
            />
            <TextField
              placeholder={t('global.phoneNumber')}
              value={inputValue.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
            />
            <Box width={128} height={42} mb={'20px'}>
              <Button
                variant={'contained'}
                onClick={() => callback()}
                id={'send'}
              >
                {isLoading ? (
                  <CircularProgress color="inherit" size={25} />
                ) : (
                  <Typography>{t('global.send')}</Typography>
                )}
              </Button>
            </Box>
          </Stack>
        </Stack>
        <Divider orientation={isMobile ? 'horizontal' : 'vertical'} variant="middle" flexItem />
        <Stack width={'35%'}>
          <Typography variant={'largeBold'} color={'tertiary.600'}>
            {t('start.otherOptions')}
          </Typography>
          <List>
            {contactsList.map((item, index) => (
              <ListItem key={index}>
                <Box>
                  <Link href={item.link} underline={'none'} target={'_blank'} display={'flex'} alignItems={'center'} gap={'10px'}>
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
                  </Link>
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
