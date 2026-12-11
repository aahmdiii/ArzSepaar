import IconFacebook from '@new-arzsepaar/assets/svg/facebook-icon.svg';
import IconTwitter from '@new-arzsepaar/assets/svg/twitter-icon.svg';
import IconYoutube from '@new-arzsepaar/assets/svg/youtube-icon.svg';
import IconTelegram from '@new-arzsepaar/assets/svg/telegram.svg';

export const footerText = [
  {
    title: 'footer.referral',
    link: `${import.meta.env.VITE_MERCHANT}affiliate`,
  },
  {
    title: 'footer.privacy',
    link: `${import.meta.env.VITE_LANDING}policy/`,
  },
  {
    title: 'footer.terms',
    link: `${import.meta.env.VITE_LANDING}agreement/`,
  },
  {
    title: 'footer.help',
    link: `${import.meta.env.VITE_MERCHANT}help`,
  },
];
export const footerICon = [
  // {
  //   icon: <IconFacebook />,
  //   link: ''
  // },
  // {
  //   icon: <IconTwitter />,
  //   link: ''
  // },
  {
    icon: <IconYoutube />,
    link: ' https://www.youtube.com/@arzsepaar'
  },
  {
    icon: <IconTelegram />,
    link: 'https://t.me/arzsepaarpay_media'
  },
];
