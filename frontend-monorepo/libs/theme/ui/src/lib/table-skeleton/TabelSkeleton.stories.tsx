import { Meta, StoryFn } from '@storybook/react';
import TableSkeleton from './index';
import React from 'react';

export default {
  component: TableSkeleton,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
} as Meta;

const Template: StoryFn<typeof TableSkeleton> = (args) => {
  return <TableSkeleton {...args} />;
};

export const Playground = Template.bind({});

Playground.args = {
  rowsNum: 6,
  column: 4,
};
