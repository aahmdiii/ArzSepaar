import {ZionBaseCard} from '@new-zion/theme-ui';
import LabeledValue from '@support/src/app/modules/shops/pages/details/components/LabelValue';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import {ZionColor} from '@mui/material/styles/createPalette';

const AutoConvert = () => {
  return (
    <ZionBaseCard isImage={false} title="Auto Convert" titleSize="largeBold">
      <Box padding="20px 20px 5px 20px">
        <Box display="flex" flexDirection="column" mb="15px">
          <Typography
            variant="small"
            color={(theme) => (theme.palette.primary as ZionColor)['contrastText']}
            sx={{opacity: '0.6'}}
          >
            Status
          </Typography>
          <Typography
            variant="xxSmallMedium"
            color={(theme) => (theme.palette.success as ZionColor)['800']}
          >
            Active
          </Typography>
        </Box>
        <LabeledValue label="Amount for conversion" value="5000$"/>
        <LabeledValue label="Currency" value="USDT" />
        <LabeledValue label="Coins for hedging" value="15" />
      </Box>
    </ZionBaseCard>
  );
}

export default AutoConvert;
