import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionTab from './index';
import Tabs from '@mui/material/Tabs';
import { TabItem } from './styled';
import Box from '@mui/material/Box';

const meta: Meta<typeof ZionTab> = {
  component: ZionTab,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'inline-radio',
      options: ['one', 'two', 'three'],
    },
  },
};

export default meta;
const Template: StoryFn<typeof ZionTab> = (args) => <ZionTab {...args} />;

export const Playground = Template.bind({});

const value = 'one';
const listTabsItem = ['one', 'two', 'three'];
Playground.args = {
  listTabsItem,
  value,
  callback: (event, newValue) => console.log(event, newValue),
};
