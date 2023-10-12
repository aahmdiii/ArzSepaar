import { Meta, StoryFn } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';

export default {
  title: 'Skeleton',
  component: Skeleton,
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
      options: ['text', 'rectangular', 'rounded', 'circular'],
    },
    width:{
      control: 'inline-radio',
      options: ['50px', '100px', '150px', '200px'],
    },
    height:{
      control: 'inline-radio',
      options: ['50px', '100px', '150px', '200px'],
    }
  },
} as Meta;

const Template: StoryFn<typeof Skeleton> = (args) => (
  <Skeleton {...args}>{args.children}</Skeleton>
);

export const Playground = Template.bind({});

Playground.args = {
  variant: 'circular',
  width: '200px',
  height: '200px',
};

export const Variants = () => (
  <Stack spacing={2} maxWidth={300}>
    <Skeleton variant="text" width='100px' height='100px'>text</Skeleton>
    <Skeleton variant="rectangular" width='100px' height='100px'>rectangular</Skeleton>
    <Skeleton variant="rounded" width='100px' height='100px'>rounded</Skeleton>
    <Skeleton variant="circular" width='100px' height='100px'>circular</Skeleton>
  </Stack>
);
