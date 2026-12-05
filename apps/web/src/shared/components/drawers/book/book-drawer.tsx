import type { BookResponse } from '@hobbies-collection/shared';
import { BookIcon, BookOpenIcon, Calendar1Icon, UserRoundPenIcon } from 'lucide-react';
import { BookDrawerContentWrapper } from '~/shared/components/drawers/book/book-drawer-content-wrapper';
import { BookDrawerMarkCompletedButton } from '~/shared/components/drawers/book/book-drawer-mark-completed-button';
import { BookDrawerSkeleton } from '~/shared/components/drawers/book/book-drawer-skeleton';
import { LinksGroup } from '~/shared/components/layout/links-group';
import { AppImage } from '~/shared/components/ui/app-image';
import { Drawer } from '~/shared/components/ui/drawer';
import { Rating } from '~/shared/components/ui/rating';
import { SummaryBlock } from '~/shared/components/ui/summary-block';

type Props = {
  data?: BookResponse;
  isLoading: boolean;
  onCloseNavigation: VoidFunction;
};

const getDataConfig = (book: BookResponse) => {
  const config = [
    {
      label: 'Publication year',
      icon: <Calendar1Icon />,
      value: book.publicationYear,
      hidden: book.status === 'PLANNED' && book.publicationYear === new Date().getFullYear(),
    },
    {
      label: 'Pages',
      icon: <BookOpenIcon />,
      value: book.pagesNumber,
      hidden: !book.pagesNumber || book.pagesNumber <= 1,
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
      hidden: book.genres.length === 0,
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
      hidden: book.authors.length === 0,
    },
  ];

  return config.filter((item) => !item.hidden);
};

export const BookDrawer = ({ data, isLoading, onCloseNavigation }: Props) => {
  return (
    <Drawer onClose={onCloseNavigation} isOpen maxWidth={420}>
      {isLoading && <BookDrawerSkeleton />}
      {data && !isLoading && (
        <div className="min-h-screen overflow-x-hidden overflow-y-auto flex flex-col relative">
          {data.status === 'PLANNED' && (
            <div className="absolute bg-cyan-600 text-white py-2 px-4 rounded-br-xl shadow-xl top-0 left-0 uppercase">
              Planned
            </div>
          )}
          {data.rating && data.status !== 'PLANNED' && (
            <div className="absolute top-0 left-0 bg-slate-800 py-2 px-4 rounded-br-xl shadow-xl">
              <Rating value={data.rating} linkTo="/books" />
            </div>
          )}
          <div className="w-full">
            <AppImage src={data.imagePath} />
          </div>
          <BookDrawerContentWrapper>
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
          </BookDrawerContentWrapper>
        </div>
      )}
    </Drawer>
  );
};
