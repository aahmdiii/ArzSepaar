import { FC } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { ContainerBox, IconFooterBox } from './styled';
import { footerICon } from './constant';
import { IFooter } from './model';

type FooterText = {
  footerText: IFooter[];
};
export const Footer: FC<FooterText> = ({ footerText }) => {
  const { t } = useTranslation();
  return (
    <ContainerBox className={'footer'}>
      <Box className={'copyWrite'}>
        <Typography variant="xxxSmallSemiBold">© DB Zion, 2023</Typography>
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
            <a href={item.link} style={{ textDecoration: 'none' }}>
              <Typography
                variant="xxSmallMedium"
                color="tertiary.100"
                key={index}
              >
                {t(item.title)}
              </Typography>
            </a>
          );
        })}
      </Box>
      <Box display="flex" gap={1} padding={'5px'} className={'socialNetwork'}>
        {footerICon.map((item, index) => (
          <IconFooterBox display="flex" alignItems="center" key={index}>
            {item.icon}
          </IconFooterBox>
        ))}
      </Box>
    </ContainerBox>
  );
};
Footer.displayName = 'Footer';
export default Footer;
