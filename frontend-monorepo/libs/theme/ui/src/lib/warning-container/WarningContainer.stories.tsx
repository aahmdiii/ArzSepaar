import type {Meta, StoryFn} from '@storybook/react';
import React from 'react';
import WarningContainer from './index';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const meta: Meta<typeof WarningContainer> = {
  component: WarningContainer,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof WarningContainer> = (args) => (
  <WarningContainer {...args}>{args.children}</WarningContainer>
);

export const Playground = Template.bind({});

Playground.args = {
  children: (
    <Box>
      <Typography component={'h3'}>
        What is Lorem Ipsum?
      </Typography>
      <Typography component={'p'}>
        Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's
        standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make
        a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting,
        remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing
        Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions
        of Lorem Ipsum.
      </Typography>
    </Box>
  )
};
