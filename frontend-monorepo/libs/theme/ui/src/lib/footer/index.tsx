import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import {useTranslation} from 'react-i18next';
import IconTelegram from '@new-zion/assets/svg/telegram-icon.svg';
import IconTwitter from '@new-zion/assets/svg/twitter-icon.svg';
import IconYoutube from '@new-zion/assets/svg/youtube-icon.svg';
import IconFacebook from '@new-zion/assets/svg/facebook-icon.svg';
import SvgIcon from '@mui/material/SvgIcon';
import {IconFooterBox} from './styled';
import {footerICon, footerText} from '@merchant/src/core/constant/footer';

export const Footer = () => {

  const {t} = useTranslation();
  return (
    <>
      <Divider/>
      <Box paddingY={2} paddingX={4} display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="xxxSmallSemiBold">
            © DB Zion, 2022
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          {footerText.map((item) => {
            return <Typography variant="xxSmallMedium" color='tertiary.100'>{t(item.title)}</Typography>
          })}
        </Box>
        <Box display="flex" gap={1}>
          {footerICon.map((item) => (
            <IconFooterBox display="flex" alignItems="center">
              {item.icon}
            </IconFooterBox>
          ))}
        </Box>
      </Box>
    </>
  )
}
Footer.displayName = 'Footer';
export default Footer;
