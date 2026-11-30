import { type ComponentProps } from 'react';
import clsx from 'clsx';

type PageLayoutProps = ComponentProps<'div'>;

export const PageLayout = ({ children, className, ...rest }: PageLayoutProps) => {
  return (
    <div {...rest} className={clsx('max-md:min-h-screen flex gap-5 p-5 w-full', className)}>
      {children}
    </div>
  );
};
