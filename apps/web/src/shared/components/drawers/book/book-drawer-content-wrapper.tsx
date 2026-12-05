export const BookDrawerContentWrapper = ({ children }: React.PropsWithChildren) => {
  return (
    <div className="p-5 pt-0 grow relative flex flex-col gap-5 bg-slate-800">
      <div className="absolute w-full h-25 -top-25 left-0 bg-linear-to-t from-slate-800 to-transparent" />
      {children}
    </div>
  );
};
