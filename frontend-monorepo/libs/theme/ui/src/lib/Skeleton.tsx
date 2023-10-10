// checkbox.component.tsx

import {
  Skeleton as MuiSkeleton,
  SkeletonProps as MuiSkeletonProps,
} from '@mui/material';

// Only include variant, size, and color
type SkeletonBaseProps = Pick<
  MuiSkeletonProps,
  'animation' | 'width' | 'height' | 'variant'
>;

// Use all except disableRipple
// type SkeletonBaseProps = Omit<MuiSkeletonProps, "disableRipple">;

export interface SkeletonProps extends SkeletonBaseProps {
  label: string;
}

const Skeleton = ({ ...rest }: SkeletonProps) => <MuiSkeleton {...rest} />;
export default Skeleton;
