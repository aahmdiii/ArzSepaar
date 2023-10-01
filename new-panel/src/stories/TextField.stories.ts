import type {Meta, StoryObj} from '@storybook/react';

import {TextField} from './TextField';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
    title: 'Example/TextField',
    component: TextField,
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
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args

export const Outlined: Story = {
    args: {
        label: 'Outlined',
        variant: 'outlined'
    },
};
export const Filled: Story = {
    args: {
        label: 'Filled',
        variant: 'filled'
    },
};
export const Standard: Story = {
    args: {
        label: 'Standard',
        variant: 'standard'
    },
};

export const Disable: Story = {
    args: {
        label: 'Outlined',
        variant: 'outlined',
        disabled: true
    },
};