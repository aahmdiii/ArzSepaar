import type {Meta, StoryObj} from '@storybook/react';

import {Button} from './Button';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
    title: 'Example/Button',
    component: Button,
    parameters: {
        // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/react/configure/story-layout
        layout: 'centered',
    },
    // This component will have an automatically generated Autodocs entry: https://storybook.js.org/docs/react/writing-docs/autodocs
    tags: ['autodocs'],
    // More on argTypes: https://storybook.js.org/docs/react/api/argtypes
    // argTypes: {
    //   backgroundColor: { control: 'color' },
    // },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
export const Primary: Story = {
    args: {
        label: 'send',
        variant: 'contained',
        color: 'primary',
        size: 'large'
    },
};

export const Secondary: Story = {
    args: {
        label: 'send',
        variant: 'contained',
        color: 'secondary',
        size: 'large'
    },
};

export const Large: Story = {
    args: {
        label: 'send',
        variant: 'contained',
        color: 'success',
        size: 'large'
    },
};

export const Medium: Story = {
    args: {
        label: 'send',
        variant: 'contained',
        color: 'error',
        size: 'medium'
    },
};

export const Small: Story = {
    args: {
        label: 'send',
        variant: 'contained',
        color: 'primary',
        size: 'small'
    },
};