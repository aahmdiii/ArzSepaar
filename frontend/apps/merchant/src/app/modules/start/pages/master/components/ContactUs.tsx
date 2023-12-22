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
import { useMutation } from '@tanstack/react-query';
import { contactUs } from '@merchant/app/modules/start/core/service';
import { useState } from 'react';
import CircularProgress from '@mui/material/CircularProgress';
import { toast } from 'react-toastify';
import Link from '@mui/material/Link';
import {useTranslation} from 'react-i18next';

const ContactUs = () => {
  const {t} = useTranslation();
  const { mutate: postContactUs, isLoading } = useMutation(
    contactUs.useContactUs
  );
  const [inputValue, setInputValues] = useState<any>({
    name: '',
    phone: '',
  });
  const contact = () => {
    postContactUs(
      { inputValue },
      {
        onSuccess: ({ data }) => {
          toast.success('Information was sent successfully');
          inputValue.name = '';
          inputValue.phone = '';
        },
      }
    );
  };
  const handleInputChange = (field: string, value: string | number) => {
    setInputValues({ ...inputValue, [field]: value });
  };
  return (
    <Stack
      border={`1px solid ${colors.secondary['800']}`}
      borderRadius={'8px'}
      gap={'20px'}
    >
      <Stack padding={'20px 20px 0'} gap={'9px'}>
        <Typography variant={'h2'} fontWeight={700} color={'tertiary.600'}>
          {t('start.contactUs')}
        </Typography>
        <Typography variant={'smallMedium'} color={'primary.contrastText'}>
          {t('start.doYouNeedHelp')}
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
                sx={{ background: '#09BA69 !important' }}
                variant={'contained'}
                onClick={() => contact()}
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
        <Divider orientation="vertical" variant="middle" flexItem />
        <Stack width={'35%'}>
          <Typography variant={'largeBold'} color={'tertiary.600'}>
            {t('start.otherOptions')}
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
                  <Link href={item.link} underline={'none'} target={'_blank'}>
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
