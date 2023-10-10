import Checkbox from '@mui/material/Checkbox';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { CustomColor } from '@mui/material/styles/createPalette';
// import {WidgetCard} from "../../../../../../../libs/theme/ui/src/lib/WidgetCard";
import { WidgetCard } from '@new-zion/theme-ui';
import question from '../../../../../../../../frontend/src/media/svg/question.svg';
// import AreaChart from '@new-zion/assets/svg/areaChart.svg';
// import Backward from '@new-zion/assets/png/backward.png';

const Start = () => {
  return (
    <Box>
      <Typography
        variant="medium"
        color={(theme) => (theme.palette.success as CustomColor)['100']}
      >
        Welcome To Start Page
      </Typography>
      <Button variant="contained" color="tertiary">
        start
        {/*<AreaChart />*/}
      </Button>
      {/* <img src={Backward} alt={'sdvsdv'}/> */}
      <WidgetCard title="Received income" image={question}>
        <Typography variant="xLarge">234 $</Typography>
      </WidgetCard>
      <Checkbox />
    </Box>
  );
};

export default Start;
