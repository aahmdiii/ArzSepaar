import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import Search from './index';
import Box from '@mui/material/Box';

const meta: Meta<typeof Search> = {
  component: Search,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof Search> = (args) => <Search {...args} />;

export const Playground = Template.bind({});

Playground.args = {
  placeholder: 'search',
};
