import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import type {RootState} from '@merchant/src/core/store';
import {useSelector, useDispatch} from 'react-redux';
import {
  decrement,
  increment,
} from '@merchant/src/core/store/features/counter/counterSlice';
import {FilterContainer, Search, BoxMultiPercentage, BarChart, AreaChart} from '@new-zion/theme-ui';
const xAxisData = ['Category 1', 'Category 2', 'Category 3', 'Category 1', 'Category 2', 'Category 3','Category 4', 'Category 3', 'Category 4', 'Category 3', 'Category 4', 'Category 3', 'Category 4'];
const yAxisData = [100,230, 890, 70,490, 200, 150, 300, 100, 400, 200, 300,400,500];

const Wallet = () => {
  const count = useSelector((state: RootState) => state.counter.value);
  const dispatch = useDispatch();

  const data = [
    {
      currency: 'BCH',
      percentage: 80,
      sum: 220000,
    },
    {
      currency: 'USDCERC20',
      percentage: 20,
      sum: 100000,
    }
  ]

  return (
    <Box m={10}>
      <Stack direction="row" alignItems="center" spacing={4}>
        <Button onClick={() => dispatch(increment())}>Increment</Button>
        <Typography variant="xLarge">{count}</Typography>
        <Button onClick={() => dispatch(decrement())}>Decrement</Button>
      </Stack>
      <FilterContainer>
        <Search placeholder='hi'/>
      </FilterContainer>
      <BoxMultiPercentage data={data}/>
      <BarChart xAxis={xAxisData} yAxis={yAxisData}  />
      <AreaChart xAxis={xAxisData} yAxis={yAxisData} />
    </Box>
  );
};

export default Wallet;
