import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ArzSepaarCheckbox from './index';

const meta: Meta<typeof ArzSepaarCheckbox> = {
  component: ArzSepaarCheckbox,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ArzSepaarCheckbox> = (args) => (
  <ArzSepaarCheckbox {...args} />
);

export const Playground = Template.bind({});

Playground.args = {
  variant: 'outlined',
  callback: (event: boolean) => console.log(event),
  label: 'checkbox',
  isChecked: true,
};
