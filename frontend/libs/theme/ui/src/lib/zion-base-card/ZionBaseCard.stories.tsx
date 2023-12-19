import type { Meta, StoryFn } from '@storybook/react';
import React from 'react';
import ZionBaseCard from './index';

const meta: Meta<typeof ZionBaseCard> = {
  component: ZionBaseCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
const Template: StoryFn<typeof ZionBaseCard> = (args) => (
  <ZionBaseCard {...args}>{args.children}</ZionBaseCard>
);

export const Playground = Template.bind({});

Playground.args = {
  title: 'Create payment link',
  labelButton: 'button',
  description:
    'Here you can create a payment link and share it with your customer. This can be used in case they didn\'t pay enough by using regular payment tools.',
  moreDescription: 'How to create payment link?',
  isImage: false,
};

export const Default = () => (
  <ZionBaseCard
    title="Create payment link"
    labelButton="button"
    description="Here you can create a payment link and share it with your customer. This can be used in case they didn't pay enough by using regular payment tools."
    moreDescription="How to create payment link?"
    isImage={false}
  />
);
