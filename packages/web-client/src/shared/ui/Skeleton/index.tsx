import clsx from 'clsx';
import { CSSProperties } from 'react';

import styles from './Skeleton.module.css';

export type SkeletonProps = {
  height?: CSSProperties['height'];
  width?: CSSProperties['width'];
  className?: string;
  fullWidth?: boolean;
  borderRadius?: number;
};

export const Skeleton = ({
  className,
  height = 24,
  width = 200,
  fullWidth = false,
  borderRadius = 6,
}: SkeletonProps) => {
  return (
    <div
      className={clsx(
        styles.container,
        fullWidth && styles.fullWidth,
        className
      )}
      style={
        {
          '--skeleton-height':
            typeof height === 'number' ? `${height}px` : height,
          '--skeleton-width': typeof width === 'number' ? `${width}px` : width,
          '--custom-skeleton-border-radius': `${borderRadius}px`,
        } as CSSProperties
      }
    />
  );
};
