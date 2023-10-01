import type {Meta, StoryObj} from '@storybook/react';

import {Skeleton} from './Skeleton';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
    title: 'Example/Skeleton',
    component: Skeleton,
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
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args
// 'text' | 'rectangular' | 'rounded' | 'circular'
export const Text: Story = {
    args: {
        label: 'Text',
        variant: 'text',
        width: 100,
        height: 40
    },
};
export const Rectangular: Story = {
    args: {
        label: 'Rectangular',
        variant: 'rectangular',
        animation: 'wave',
        width: 90,
        height: 80
    },
};
export const Rounded: Story = {
    args: {
        label: 'Rounded',
        variant: 'rounded',
        animation: 'pulse',
        width: 210,
        height: 90
    },
};

export const Circular: Story = {
    args: {
        label: 'Circular',
        variant: 'circular',
        animation: false,
        width: 100,
        height: 100
    },
};