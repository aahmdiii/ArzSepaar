import {styled} from '@mui/material/styles';
import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import telegramIcon from '/assets/telegram-icon.svg';
import whatsAppIcon from '/assets/whatsapp.svg';
import emailIcon from '/assets/letter.svg';

export const IconContainer = styled(Box)(({ theme }) => ({
  width: 35,
  height: 35,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: `1px solid ${(theme.palette.secondary as ArzSepaarColor)['600']}`,
  borderRadius: '8px',
  backgroundColor: (theme.palette.secondary as ArzSepaarColor)['300'],
}));
export const contactsList = [
  {
    title: 'Telegram',
    icon: telegramIcon,
    link: 'https://t.me/ArzSepaarTechSupportBot'
  },
  {
    title: 'Whatsapp',
    icon: whatsAppIcon,
    link: 'https://wa.me/message/54XA4NXTRNCZK1'
  },
  {
    title: 'support@arzsepaar.com',
    icon: emailIcon,
    link: 'mailto:support@arzsepaar.com'
  },
];
