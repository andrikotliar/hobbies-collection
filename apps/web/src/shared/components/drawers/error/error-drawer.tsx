import { useNavigate, type ErrorComponentProps } from '@tanstack/react-router';
import type { FileRoutesByTo } from '~/routeTree.gen';
import { Drawer } from '~/shared/components/ui/drawer';

type Props = ErrorComponentProps & {
  title: string;
  closePath: keyof FileRoutesByTo;
};

export const ErrorDrawer = ({ error, title, closePath }: Props) => {
  const navigate = useNavigate();

  const closeDrawer = () => {
    navigate({
      to: closePath,
      search: (prev) => prev,
    });
  };

  return (
    <Drawer isOpen onClose={closeDrawer} maxWidth={940}>
      <div className="w-full h-full flex items-center justify-center">
        <div>
          <div className="text-lg text-red-400">{title}</div>
          <div className="text-center max-w-md w-full text-sm text-slate-700">{error.message}</div>
        </div>
      </div>
    </Drawer>
  );
};
