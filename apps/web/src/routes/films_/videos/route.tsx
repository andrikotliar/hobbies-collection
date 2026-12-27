import { FilmVideosQueriesSchema } from '@hobbies-collection/shared';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { PlayIcon, SearchIcon } from 'lucide-react';
import { useState } from 'react';
import { TextInput } from '~/shared/components/controls/text-input';
import { PageTopNavigation } from '~/shared/components/layout/page-top-navigation';
import { Pagination } from '~/shared/components/layout/pagination';
import { Modal } from '~/shared/components/modals/modal';
import { AppImage } from '~/shared/components/ui/app-image';
import { Loader } from '~/shared/components/ui/loader';
import { getFilmsPagesTopNavConfig } from '~/shared/configs/films-pages-top-nav-config';
import { getEmbeddableYoutubeUrl } from '~/shared/helpers/get-embeddable-youtube-url';
import { buildGetFilmVideosQueryOptions } from '~/shared/helpers/query-options/films.options';
import { useDebouncedSearch } from '~/shared/hooks/use-debounced-search';

export const Route = createFileRoute('/films_/videos')({
  validateSearch: (search) => FilmVideosQueriesSchema.parse(search),
  loader: async ({ context, location }) => {
    await context.queryClient.ensureQueryData(buildGetFilmVideosQueryOptions(location.search));
  },
  component: RouteComponent,
});

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useSuspenseQuery(buildGetFilmVideosQueryOptions(search));
  const [selectedVideo, setSelectedVideo] = useState<string>();

  const handleSearch = useDebouncedSearch((value) => {
    if (!value.length) {
      navigate({
        search: (prev) => ({
          ...prev,
          pageIndex: 0,
          q: undefined,
        }),
      });
      return;
    }

    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex: 0,
        q: value,
      }),
    });
  });

  const handlePageNavigation = (pageIndex: number) => {
    navigate({
      search: (prev) => ({
        ...prev,
        pageIndex,
      }),
    });
  };

  return (
    <div className="flex flex-col w-full p-5 min-h-screen">
      {isLoading && <Loader isFullPage />}
      <div className="flex items-center gap-5 justify-between flex-wrap">
        <PageTopNavigation getLinks={getFilmsPagesTopNavConfig} />
        <TextInput
          icon={<SearchIcon />}
          placeholder="Search films"
          className="xl:max-w-md w-full max-md:has-[input:focus]:calc(100wv-40px) max-md:has-[input:focus]:shrink-0"
          onChange={handleSearch}
          isClearable
        />
      </div>
      <div className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-5">
        {data.list.map((video) => {
          const params = getEmbeddableYoutubeUrl(video.url, {
            rel: '0',
            showinfo: '0',
            autoplay: '1',
          });
          return (
            <button
              key={video.id}
              onClick={() => setSelectedVideo(params.value)}
              className="cursor-pointer group text-left"
            >
              <div className="aspect-video rounded-xl overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-full bg-black/50 group-hover:bg-black/60 transition-colors" />
                <PlayIcon className="absolute top-1/2 left-1/2 text-white fill-white size-8 -translate-1/2" />
                <AppImage src={params.preview} />
              </div>
              <div className="font-semibold mt-1 group-hover:text-sky-600">{video.label}</div>
              <div className="text-sky-600 text-xs">{video.film}</div>
            </button>
          );
        })}
      </div>
      <div className="mt-auto">
        <Pagination
          onPageChange={handlePageNavigation}
          total={data.total}
          perPageCounter={data.pageLimit}
          currentPageIndex={search.pageIndex}
          totalLabel="videos"
        />
      </div>
      <Modal isOpen={!!selectedVideo} onClose={() => setSelectedVideo(undefined)}>
        <Modal.Content withPaddings={false} theme="dark" size="video">
          <div className="text-white aspect-video bg-black text-[0px]">
            {selectedVideo && (
              <iframe
                className="w-full h-full border-0"
                src={selectedVideo}
                allow="autoplay"
                allowFullScreen
              />
            )}
          </div>
          <Modal.CloseButton onClick={() => setSelectedVideo(undefined)} />
        </Modal.Content>
      </Modal>
    </div>
  );
}
