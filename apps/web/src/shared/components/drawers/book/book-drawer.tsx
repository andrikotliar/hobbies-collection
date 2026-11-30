import type { BookResponse } from '@hobbies-collection/shared';
import { BookIcon, BookOpenIcon, Calendar1Icon, UserRoundPenIcon } from 'lucide-react';
import { BookDrawerMarkCompletedButton } from '~/shared/components/drawers/book/book-drawer-mark-completed-button';
import { LinksGroup } from '~/shared/components/layout/links-group';
import { AppImage } from '~/shared/components/ui/app-image';
import { Drawer } from '~/shared/components/ui/drawer';
import { SummaryBlock } from '~/shared/components/ui/summary-block';

type Props = {
  data?: BookResponse;
  isLoading: boolean;
  onCloseNavigation: VoidFunction;
};

const getDataConfig = (book: BookResponse) => {
  return [
    {
      label: 'Publication year',
      icon: <Calendar1Icon />,
      value: book.publicationYear,
    },
    {
      label: 'Pages',
      icon: <BookOpenIcon />,
      value: book.pagesNumber,
    },
    {
      label: 'Genres',
      icon: <BookIcon />,
      value: (
        <LinksGroup
          query={(item) => ({ genreIds: [item.id] })}
          items={book.genres}
          basePath="/books"
        />
      ),
    },
    {
      label: 'Authors',
      icon: <UserRoundPenIcon />,
      value: (
        <LinksGroup
          query={(item) => ({ authorIds: [item.id] })}
          items={book.authors.map((author) => ({ id: author.id, title: author.name }))}
          basePath="/books"
        />
      ),
    },
  ];
};

export const BookDrawer = ({ data, isLoading, onCloseNavigation }: Props) => {
  return (
    <Drawer onClose={onCloseNavigation} isOpen maxWidth={420}>
      {isLoading && <div>Loading...</div>}
      {data && (
        <div className="min-h-screen overflow-x-hidden overflow-y-auto flex flex-col relative">
          {data.status === 'PLANNED' && (
            <div className="absolute bg-cyan-600 text-white py-2 w-30 pl-5 rounded-br-full shadow-xl text-sm top-0 left-0 uppercase">
              Planned
            </div>
          )}
          <div className="w-full">
            <AppImage src={data.imagePath} />
          </div>
          <div className="p-5 pt-0 grow relative flex flex-col gap-5 bg-slate-800">
            <div className="absolute w-full h-25 -top-25 left-0 bg-linear-to-t from-slate-800 to-transparent" />
            <h3 className="text-4xl font-stretch-ultra-condensed font-bold relative -mt-5 text-white">
              {data.title}
            </h3>
            {getDataConfig(data).map((item) => (
              <SummaryBlock key={item.label} label={item.label} icon={item.icon}>
                {item.value}
              </SummaryBlock>
            ))}
            {data.status === 'PLANNED' && (
              <BookDrawerMarkCompletedButton id={data.id} title={data.title} />
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
};
