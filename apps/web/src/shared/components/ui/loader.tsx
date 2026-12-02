import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';

type Props = {
  isFullPage?: boolean;
  size?: number;
  shouldInheritColor?: boolean;
  minLoaderHight?: React.CSSProperties['minHeight'];
};

export const Loader = ({
  isFullPage = false,
  size = 60,
  shouldInheritColor = false,
  minLoaderHight,
}: Props) => {
  return (
    <div
      className={clsx(
        'flex justify-center items-center h-full w-full',
        isFullPage ? 'fixed top-0 left-0 h-screen' : 'h-full',
      )}
      style={{ minHeight: minLoaderHight }}
    >
      <LoaderCircle
        className={clsx('animate-spin', {
          ['text-sky-600']: !shouldInheritColor,
        })}
        size={size}
      />
    </div>
  );
};
