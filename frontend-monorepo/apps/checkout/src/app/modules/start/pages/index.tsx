import { Box, Button, Checkbox, Typography } from '@mui/material';
import { CustomColor } from '@mui/material/styles/createPalette';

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
      </Button>
      <Checkbox />
    </Box>
  );
};

export default Start;
