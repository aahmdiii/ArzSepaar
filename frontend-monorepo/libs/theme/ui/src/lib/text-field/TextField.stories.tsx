import { Meta, StoryFn } from '@storybook/react';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

export default {
  title: 'TextField',
  component: TextField,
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
      options: ['outlined', 'standard', 'filled'],
    },
  },
} as Meta;

const Template: StoryFn<typeof TextField> = (args) => (
  <TextField {...args}>{args.children}</TextField>
);

export const Playground = Template.bind({});

Playground.args = {
  label:'TextField',
  variant: 'outlined',
};

export const Variants = () => (
  <Stack spacing={2} maxWidth={300}>
    <TextField variant="outlined">outlined</TextField>
    <TextField variant="standard">standard</TextField>
    <TextField variant="filled">filled</TextField>
  </Stack>
);
