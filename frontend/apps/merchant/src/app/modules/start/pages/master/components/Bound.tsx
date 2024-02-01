import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircleStyle from '@new-zion/assets/svg/circles_style.svg?url';
import { boundList } from '@merchant/app/modules/start/core/constant/bound';
import { BoundCard } from '@merchant/app/modules/start/core/style/master';
import Grid from '@mui/material/Grid';
import {useTranslation} from 'react-i18next';

const Bound = () => {
  const {t} = useTranslation();
  return (
    <Grid container spacing={'20px'}>
      {boundList.map((item, index) => (
        <Grid item md={12} xs={12} lg={6} xl={6} key={index}>
          <BoundCard>
            <Box sx={{ position: 'relative' }}>
              <Box width={'100%'} height={'200px'} overflow={'hidden'}>
                <img
                  src={CircleStyle}
                  width={'100%'}
                  height={'320px'}
                  alt="circle"
                  style={{ maxWidth: 300 }}
                />
              </Box>
              <Box
                position={'absolute'}
                top={index !== 2 ? '50%' : '60%'}
                left={index !== 2 ? '45px' : '30px'}
                sx={{
                  transform: 'translateY(-50%)',
                }}
              >
                <img
                  src={item.icon.path}
                  width={item.icon.with}
                  height={item.icon.height}
                  alt="icon"
                />
              </Box>
            </Box>
            <CardContent>
              <Typography
                gutterBottom
                variant="largeBold"
                color={'tertiary.600'}
                mb={'7px'}
              >
                {t(item.title)}
              </Typography>
              <Typography
                variant="smallMedium"
                component={'p'}
                color="primary.contrastText"
              >
                {t(item.description)}
              </Typography>
            </CardContent>
          </BoundCard>
        </Grid>
      ))}
    </Grid>
  );
};

export default Bound;
