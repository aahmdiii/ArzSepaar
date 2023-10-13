import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ResultSearch from './index';

const meta: Meta<typeof ResultSearch> = {
  component: ResultSearch,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ResultSearch> = (args) => (
  <ResultSearch {...args} />
);

export const Playground = Template.bind({});

Playground.args = {
  isLoading: false,
  totalCount: 50,
};
