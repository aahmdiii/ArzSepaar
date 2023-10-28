import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import Footer from './index';

const meta: Meta<typeof Footer> = {
  component: Footer,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof Footer> = () => <Footer />;

export const Playground = Template.bind({});

Playground.args = {};
