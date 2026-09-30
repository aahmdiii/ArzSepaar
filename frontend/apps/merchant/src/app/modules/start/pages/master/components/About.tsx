import { colors, ArzSepaarBaseCard } from '@new-arzsepaar/theme-ui';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Mining from '@new-arzsepaar/assets/png/mining.png';
import Typography from '@mui/material/Typography';
import { questions } from '@merchant/app/modules/start/core/constant/about';
import {
  ImageContainer,
  MoreQuestion,
} from '@merchant/app/modules/start/core/style/master';
import { Link } from 'react-router-dom';
import {useTranslation} from 'react-i18next';

const About = () => {
  const {t} = useTranslation();
  return (
    <ArzSepaarBaseCard title={t('start.learnMoreAboutArzSepaar')}>
      <Box
        display={'flex'}
        flexDirection={{ lg: 'row', xs: 'column' }}
        alignItems={{ lg: 'center', md: 'unset', xs: 'unset' }}
        padding={'20px'}
      >
        <ImageContainer ml={{ lg: 0, xs: 15 }}>
          <img src={Mining} alt={'mining'} />
        </ImageContainer>
        <Stack width={'55%'} gap={'20px'} mt={4}>
          {questions.map((item, index) => (
            <Link to={'/help'} style={{ textDecoration: 'unset' }} key={index}>
              <Typography
                component={'span'}
                sx={{
                  borderBottom: `1px dashed ${colors.primary.contrastText}`,
                }}
              >
                {t(item)}
              </Typography>
            </Link>
          ))}
          <Link to={'/help'} style={{ textDecoration: 'unset' }}>
            <MoreQuestion>{t('start.moreQuestions')}</MoreQuestion>
          </Link>
        </Stack>
      </Box>
    </ArzSepaarBaseCard>
  );
};

export default About;
