import { Meta, StoryFn } from '@storybook/react';
import ZionSwitch from './index';
import React from 'react';

export default {
  component: ZionSwitch,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    children: {
      name: 'Label',
    },
    label: {
      control: 'inline-radio',
      options: ['Create payment link', 'Create payment ', 'payment link'],
    },
  },
} as Meta;

const Template: StoryFn<typeof ZionSwitch> = (args) => {
  console.log(args, 'switch');
  return <ZionSwitch {...args} />;
};

export const Playground = Template.bind({});

Playground.args = {
  label: 'switch',
  isChecked: true,
  callback: (e) => console.log(e),
};
