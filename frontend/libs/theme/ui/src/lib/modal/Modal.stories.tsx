import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionModal from './index';
import Box from '@mui/material/Box';
import ZionSwitch from '../switch';

let isOpen = true;
const meta: Meta<typeof ZionModal> = {
  component: ZionModal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    children: {
      name: 'Label',
    },
    isOpen: {
      control: 'inline-radio',
      options: [isOpen, !isOpen],
    },
    minWidth: {
      control: 'inline-radio',
      options: ['300px', '500px', '800px'],
    },
  },
};

export default meta;
const Template: StoryFn<typeof ZionModal> = (args) => (
  <ZionModal {...args}>{args.children}</ZionModal>
);

export const Playground = Template.bind({});

Playground.args = {
  setIsOpen: () => (isOpen = !isOpen),
  isOpen: isOpen,
  title: 'Attention!',
  description:
    'You are going to remove your link. This actin can not be undone.',
  maxWidth: '390px',
  children: (
    <Box>
      <ZionSwitch
        label="label"
        callback={(e) => console.log(e)}
        isChecked
        isDisabled={false}
      />
    </Box>
  ),
};
