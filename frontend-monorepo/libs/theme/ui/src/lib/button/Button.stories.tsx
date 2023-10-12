import { Meta, StoryFn } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

export default {
  title: 'Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    children: {
      name: 'Label',
    },
    variant: {
      control: 'inline-radio',
      options: ['contained', 'text','outlined'],
    },
    size: {
      control: 'inline-radio',
      options: ['small', 'medium', 'large'],
    },
    color: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'error', 'success'],
    },
  },
} as Meta;

const Template: StoryFn<typeof Button> = (args) => (
  <Button {...args}>{args.children}</Button>
);

export const Playground = Template.bind({});

Playground.args = {
  children: 'Click Me',
  color: 'error',
  size: 'small',
  variant: 'contained',
};

export const Variants = () => (
  <Stack spacing={2} maxWidth={300}>
    <Button variant="text">text</Button>
    <Button variant="contained">contained</Button>
    <Button variant="outlined">outlined</Button>
  </Stack>
);
export const Colors = () => (
  <Stack spacing={2} maxWidth={300}>
    <Button color="primary" variant="contained">
      primary
    </Button>
    <Button color="secondary" variant="contained">
      secondary
    </Button>
    <Button color="error" variant="contained">
      error
    </Button>
    <Button color="success" variant="contained">
      success
    </Button>
  </Stack>
);
