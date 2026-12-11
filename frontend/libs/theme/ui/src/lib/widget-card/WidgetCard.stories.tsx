import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import WidgetCard from './index';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Question from '@new-arzsepaar/assets/svg/question.svg';

const meta: Meta<typeof WidgetCard> = {
  component: WidgetCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};
export default meta;
const Template: StoryFn<typeof WidgetCard> = (args) => (
  <WidgetCard {...args}>{args.children}</WidgetCard>
);

export const Playground = Template.bind({});
Playground.args = {
  title: 'Received income',
  image: Question,
};

export const Default = () => (
  <Box minWidth={'200px'} my="2rem">
    <WidgetCard title="Received income" image={Question}>
      <Typography variant="body2">234 $</Typography>
    </WidgetCard>
  </Box>
);
