import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import { useSelector, useDispatch } from 'react-redux';
import {RootState} from '@checkout/core/store';

const Wallet = () => {
  const count = useSelector((state: RootState) => state.counter.value);
  const dispatch = useDispatch();

  return (
    <Box m={10}>
      <Stack direction="row" alignItems="center" spacing={4}>
        {/*<Button onClick={() => dispatch(increment())}>Increment</Button>*/}
        <Typography variant="xLarge">{count}</Typography>
        {/*<Button onClick={() => dispatch(decrement())}>Decrement</Button>*/}
      </Stack>
    </Box>
  );
};

export default Wallet;
