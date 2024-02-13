import {styled} from '@mui/material/styles';
import Box from '@mui/material/Box';
import {ZionColor} from '@mui/material/styles/createPalette';
import TelegramIcon from '@new-zion/assets/svg/telegram-icon.svg';
import WhatsAppIcon from '@new-zion/assets/svg/whatsapp.svg';
import EmailIcon from '@new-zion/assets/svg/letter.svg';

export const IconContainer = styled(Box)(({ theme }) => ({
  width: 35,
  height: 35,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${(theme.palette.secondary as ZionColor)['600']}`,
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ZionColor)['300'],
}));
export const contactsList = [
  {
    title: 'Telegram',
    icon: <TelegramIcon />,
    link: 'https://t.me/ZionTechSupportBot'
  },
  {
    title: 'Whatsapp',
    icon: <WhatsAppIcon />,
    link: 'https://wa.me/message/54XA4NXTRNCZK1'
  },
  {
    title: 'support@zionpayment.com',
    icon: <EmailIcon />,
    link: 'mailto:support@zionpayment.com'
  },
];
