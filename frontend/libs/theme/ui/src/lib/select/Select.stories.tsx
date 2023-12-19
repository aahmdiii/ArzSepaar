import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionSelect from './index';
import Box from '@mui/material/Box';

const meta: Meta<typeof ZionSelect> = {
  component: ZionSelect,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ZionSelect> = (args) => <ZionSelect {...args} />;

export const Playground = Template.bind({});
let value = 'value';
const changeSelect = (e: string | number) => {
  console.log(e, 'event ');
  value = e.toString();
};
Playground.args = {
  options: [
    { label: 'label', value: 'value' },
    { label: 'label2', value: 'value1' },
  ],
  value: 'value',
};


export const Default = () => (
  <Box minWidth={'200px'} my="2rem">
    <ZionSelect
      options={[
        { label: 'label', value: 'value' },
        { label: 'label2', value: 'value1' },
      ]}
      value={value}
      callback={changeSelect}
    />
  </Box>
);
