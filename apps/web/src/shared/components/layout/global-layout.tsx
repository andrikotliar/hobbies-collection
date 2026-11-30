import { HeadContent, Outlet } from '@tanstack/react-router';
import { AppNavigation } from './app-navigation';

export const GlobalLayout = () => {
  return (
    <>
      <HeadContent />
      <div className="flex items-start pb-15 md:pb-0 min-h-screen w-full">
        <AppNavigation />
        <Outlet />
      </div>
    </>
  );
};
