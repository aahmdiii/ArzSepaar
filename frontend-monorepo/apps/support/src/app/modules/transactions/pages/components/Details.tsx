import {Back, ZionBaseCard} from '@new-zion/theme-ui';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { ZionColor } from '@mui/material/styles/createPalette';
import {listDetails} from '../../core/constant';

const Details = () => {

  return (
    <Box>
      <Back link="/transactions" />
      <Divider sx={{ marginBottom: '20px' }} />
      <ZionBaseCard title="Details">
        <Box padding="20px">
          {
            listDetails.map((item,index) => {
              return(
                <Box display="flex" width="25%" justifyContent="space-between" key={index}>
                  <Box>
                    <Typography
                      variant="xxSmallBold"
                      color={(theme) => (theme.palette.tertiary as ZionColor)['100']}
                    >
                      {item.key}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="start" width="20%">
                    <Typography
                      variant="xxSmallMedium"
                      color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
                    >
                      {item.value}
                    </Typography>
                  </Box>
                </Box>
              )
            })
          }
        </Box>
      </ZionBaseCard>
    </Box>
  );
}

export default Details;
