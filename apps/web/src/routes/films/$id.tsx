import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { FilmDrawer } from '~/shared/components/drawers/film/film-drawer';
import { buildGetFilmQueryOptions } from '~/shared/helpers/query-options/films.options';

export const Route = createFileRoute('/films/$id')({
  component: RouteComponent,
});

function RouteComponent() {
  const params = Route.useParams();
  const navigate = Route.useNavigate();
  const { data, isLoading } = useQuery(buildGetFilmQueryOptions(Number(params.id)));

  const closeDrawer = () => {
    navigate({
      to: '/films',
      search: (prev) => prev,
    });
  };

  return <FilmDrawer data={data} isLoading={isLoading} onCloseNavigation={closeDrawer} />;
}
