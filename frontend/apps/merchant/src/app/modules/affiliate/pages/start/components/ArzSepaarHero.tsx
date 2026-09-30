  import Box from '@mui/material/Box';
import {ArzSepaarColor} from '@mui/material/styles/createPalette';
import Typography from '@mui/material/Typography';
import {useTranslation} from 'react-i18next';
import {colors} from '@new-arzsepaar/theme-ui';
import Divider from '@mui/material/Divider';
import earth from '/assets/earth.svg';
import funds from '/assets/money.svg';
import Button from '@mui/material/Button';
import {shapeImage} from '../../../core/constant';
import anonymous from '@new-arzsepaar/assets/png/anonymous.png';

const ArzSepaarHero = () => {
  const {t} = useTranslation();
  return (
    <Box
      width="100%"
      sx={{backgroundColor: (theme) => (theme.palette.tertiary as ArzSepaarColor)['700'], borderRadius: '8px'}}
      display="flex"
    >
      <Box width={{xs: '100%', lg: '45%'}}>
        <Box width="100%" padding="20px">
          <Box display="flex">
            <Typography
              fontSize="40px"
              fontWeight="700"
              color={(theme) => (theme.palette.success as ArzSepaarColor)['main']}
            >
              {t('start.arzsepaar')}
            </Typography>
            <Typography
              fontSize="40px"
              fontWeight="700"
              color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}
              ml={1}
            >
              {t('affiliate.start.hero')}
            </Typography>
          </Box>
          <Box>
            <Typography variant="smallMedium" color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}>
              {t('affiliate.start.affiliateProgramThatWillGive')}
            </Typography>
          </Box>
        </Box>
        <Box width="100%" sx={{border: '1px solid', borderLeft: '0', borderColor: `${colors.tertiary['900']}`}}>
          <Box display="flex" padding="10px 20px">
            <img src={funds} alt="funds" width="20px" height="20px"/>
            <Box display="flex" flexDirection="column" ml={2}>
              <Typography variant="largeBold" color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}>
                {t('affiliate.start.earnUpTo')}
              </Typography>
              <Typography
                variant="xxSmallMedium"
                color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}
                sx={{opacity: '0.6'}}
              >
                {t('affiliate.start.bonusesForTurnoverVolume')}
              </Typography>
            </Box>
          </Box>
          <Divider sx={{background: (theme) => (theme.palette.tertiary as ArzSepaarColor)['900']}}/>
          <Box display="flex" padding="10px 20px">
            <img src={earth} alt="earth" width="20px" height="20px"/>
            <Box display="flex" flexDirection="column" ml={2}>
              <Typography variant="largeBold" color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}>
                {t('affiliate.start.countries')}
              </Typography>
              <Typography
                variant="xxSmallMedium"
                color={(theme) => (theme.palette.secondary as ArzSepaarColor)['main']}
                sx={{opacity: '0.6'}}
              >
                {t('affiliate.start.closedCommunity')}
              </Typography>
            </Box>
          </Box>
        </Box>
        <Box padding="10px 20px 20px 20px">
          <Button variant="contained" disabled>
            {t('affiliate.start.becomeAPartner')}
          </Button>
        </Box>
      </Box>
      <Box
        alignItems={'center'}
        justifyContent={'center'}
        position={'relative'}
        display={{xs: 'none', lg: 'flex'}}
        width="60%"
        sx={{
          background: 'radial-gradient(50% 50% at 50% 50%, rgba(255, 255, 255, 0.22) , rgba(112, 112, 112, 0.00) 100%)',
        }}
      >
        {shapeImage.map((item) =>
          item.noSVG ? (
            <Box
              position={'absolute'}
              right={item.right}
              bottom={item.bottom}
              left={item.left}
              top={item.top}
              height={item.height}
              width={item.width}
              style={item.style}
            >
              <img src={item.path} alt="O"/>
            </Box>
          ) : (
            <Box
              position={'absolute'}
              right={item.right}
              bottom={item.bottom}
              left={item.left}
              top={item.top}
              height={item.height}
              width={item.width}
              style={item.style}
            >
              {item.path}
            </Box>
          )
        )}
        <Box
          display="flex"
        >
          <img src={anonymous} style={{
              marginTop: "35px"
            }}
            width="340px"
            height="380px"
            alt="Anonymous"
          />
        </Box>
      </Box>
    </Box>
  );
};

export default ArzSepaarHero;
