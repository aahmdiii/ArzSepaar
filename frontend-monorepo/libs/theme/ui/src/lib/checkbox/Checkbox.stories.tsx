import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionCheckbox from './index';

const meta: Meta<typeof ZionCheckbox> = {
  component: ZionCheckbox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ZionCheckbox> = (args) => (
  <ZionCheckbox {...args} />
);

export const Playground = Template.bind({});

Playground.args = {
  variant: 'outlined',
  callback: (event: boolean) => console.log(event),
  label: 'checkbox',
  isChecked: true,
};
