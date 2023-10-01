import type {Meta, StoryObj} from '@storybook/react';

import {CheckBox} from './CheckBox';

// More on how to set up stories at: https://storybook.js.org/docs/react/writing-stories/introduction#default-export
const meta = {
    title: 'Example/Checkbox',
    component: CheckBox,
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
} satisfies Meta<typeof CheckBox>;

export default meta;
type Story = StoryObj<typeof meta>;

// More on writing stories with args: https://storybook.js.org/docs/react/writing-stories/args

export const Primary: Story = {
    args: {
        label: 'send',
        color: 'primary',
        defaultChecked: true
    },
};
export const Success: Story = {
    args: {
        label: 'send',
        color: 'success',
        defaultChecked: true
    },
};
export const Error: Story = {
    args: {
        label: 'send',
        color: 'error',
        defaultChecked: true
    },
};

export const Disabled: Story = {
    args: {
        label: 'send',
        color: 'error',
        disabled: true,
        defaultChecked: true
    },
};