import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ContainerBox, IconFooterBox } from './styled';
import { footerICon } from './constant';
import { IFooter } from './model';
import Link from '@mui/material/Link';

type FooterText = {
  footerText: IFooter[];
};
export const Footer: FC<FooterText> = ({ footerText }) => {
  const { t } = useTranslation();
  return (
    <ContainerBox className={'footer'}>
      <Box className={'copyWrite'}>
        <Typography variant="xxxSmallSemiBold">© Zion, 2024</Typography>
      </Box>
      <Box
        display="flex"
        flexWrap="wrap"
        gap={2}
        sx={{ order: { xs: 1, md: 0, lg: 0 } }}
        className={'navigation'}
      >
        {footerText.map((item, index) => {
          return (
            <Link
              key={index}
              href={item.link}
              style={{ textDecoration: 'none' }}
            >
              <Typography variant="xxSmallMedium" color="tertiary.100">
                {t(item.title)}
              </Typography>
            </Link>
          );
        })}
      </Box>
      <Box display="flex" gap={1} padding={'5px'} className={'socialNetwork'}>
        {footerICon.map((item, index) => (
          <Link
            key={index}
            href={item.link}
            target={'_blank'}
            underline={'none'}
          >
            <IconFooterBox display="flex" alignItems="center">
              <img src={item.icon} alt=""/>
            </IconFooterBox>
          </Link>
        ))}
      </Box>
    </ContainerBox>
  );
};
Footer.displayName = 'Footer';
export default Footer;
