import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionModal from './index';
import Box from '@mui/material/Box';
import ZionSwitch from '../switch';

const meta: Meta<typeof ZionModal> = {
  component: ZionModal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ZionModal> = (args) => (
  <ZionModal {...args}>{args.children}</ZionModal>
);

export const Playground = Template.bind({});

let isOpen = true;
Playground.args = {
  setIsOpen: () => (isOpen = !isOpen),
  isOpen: isOpen,
  title: 'Attention!',
  description:
    'You are going to remove your link. This actin can not be undone.',
  maxWidth: '390px',
};

export const Default = () => (
  <ZionModal
    setIsOpen={() => (isOpen = !isOpen)}
    isOpen={isOpen}
    title="Attention!"
    description="You are going to remove your link. This actin can not be undone."
    maxWidth="390px"
  >
    <Box>
      <ZionSwitch
        label="label"
        callback={(e) => console.log(e)}
        isChecked
        isDisabled={false}
      />
    </Box>
  </ZionModal>
);
