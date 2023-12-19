import Rocket from '@new-zion/assets/png/rocket.png';
import HappyFace from '@new-zion/assets/png/face.png';
import TelegramIcon from '@new-zion/assets/svg/telegram-icon.svg'
import WhatsAppIcon from '@new-zion/assets/svg/whatsapp.svg'
import PhoneIcon from '@new-zion/assets/svg/phone.svg'
import EmailIcon from '@new-zion/assets/svg/email.svg'
import MessageIcon from '@new-zion/assets/svg/chat.svg';
import LightIcon from '@new-zion/assets/svg/lightning.svg';

export const featureCardItemsText = [
  {
    question: 'start.featureQuestion',
    answer: 'start.featureTitle',
    img: Rocket,
  },
  {
    question: 'start.featureQuestion1',
    answer: 'start.featureTitle1',
    img: HappyFace,
  }
]

export const otherOptions = [
  {
    title: 'Telegram',
    icon: <TelegramIcon />,
  },
  {
    title: 'Whatsapp',
    icon: <WhatsAppIcon />,
  },
  {
    title: '8-800-9999-6547',
    icon: <PhoneIcon />,
  },
  {
    title: 'support@zion.ae',
    icon: <EmailIcon />
  },
]

export const cryptoItems = [
  {
    title: '',
    icon: <MessageIcon/>,
  },
  {
    title: '',
    icon: <LightIcon/>,
  },
]
