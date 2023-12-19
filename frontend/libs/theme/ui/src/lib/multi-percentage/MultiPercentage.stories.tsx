import type {Meta, StoryFn} from '@storybook/react';
import React from 'react';
import MultiPercentage from './index';
import Box from '@mui/material/Box';

const meta: Meta<typeof MultiPercentage> = {
  component: MultiPercentage,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof MultiPercentage> = (args) => (
  <Box width={'100%'} p={3}>
    <MultiPercentage {...args} />
  </Box>
);

export const Playground = Template.bind({});

const data = [
  {
    currency_name: 'BNB',
    amount: 10000,
    percentage: 20,
  },
  {
    currency_name: 'BTC',
    amount: 20000,
    percentage: 80,
  },
];
Playground.args = {
  data: data,
};

export const Default = () => (
  <Box p={3}>
    <MultiPercentage data={data}/>
  </Box>
);
