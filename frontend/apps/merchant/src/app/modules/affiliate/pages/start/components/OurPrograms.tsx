import Box from '@mui/material/Box';
import {ZionBaseCard} from '@new-zion/theme-ui';
import {useTranslation} from 'react-i18next';
import {ZionColor} from '@mui/material/styles/createPalette';
import {maskCard} from '@merchant/app/modules/affiliate/core/constant';
import Typography from '@mui/material/Typography';

const OurPrograms = () => {
  const {t} = useTranslation();
  return (
    <ZionBaseCard
      title={t('affiliate.start.ourPrograms')}
      labelButton={t('affiliate.start.findOutMore')}
      description={t('affiliate.start.toLearnMoreAboutEachProgram')}
      disable={true}
    >
      <Box width="100%" padding="20px" flexDirection={{xs: 'column', md: 'row'}} display="flex" justifyContent="space-between">
        {
          maskCard.map((maskCard: any) => {
            return (
              <Box
                padding="20px"
                width={{xs: '100%', md: '32%'}}
                sx={{backgroundColor: (theme) => (theme.palette.tertiary as ZionColor)['100A']}} borderRadius="8px"
                marginTop={{xs: '10px', md: '0'}}
              >
                <Box
                  position={'relative'}
                  justifyContent="right"
                  height={'140px'}
                  display={{xs: 'none', lg: 'flex'}}
                >
                  {maskCard.big}
                  {maskCard.normal}
                  {maskCard.small}
                  {maskCard.mask}
                </Box>
                <Box display="flex" flexDirection="column">
                  <Typography variant="largeBold" color={(theme) => (theme.palette.secondary as ZionColor)['main']}>
                    {t(maskCard.title)}
                  </Typography>
                  <Typography
                    variant="smallMedium"
                    color={(theme) => (theme.palette.secondary as ZionColor)['main']}
                    sx={{opacity: '0.7'}}
                  >
                    {t(maskCard.description)}
                  </Typography>
                </Box>
              </Box>
            );
          })
        }
      </Box>
    </ZionBaseCard>
  );
};

export default OurPrograms;
