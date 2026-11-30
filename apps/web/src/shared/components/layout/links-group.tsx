import type { FileRoutesByTo } from '~/routeTree.gen';
import { DataLink } from '../links/data-link';
import { LinksGroupWrapper } from './links-group-wrapper';

type Item = { id: number; title: string };

type Props = {
  basePath: keyof FileRoutesByTo;
  items: Item[];
  query: (item: Item) => Record<string, any>;
};

export const LinksGroup = ({ basePath, items, query }: Props) => {
  if (items.length === 0) {
    return <span>N/A</span>;
  }

  return (
    <LinksGroupWrapper>
      {items.map((item) => (
        <DataLink to={basePath} query={query(item)} key={item.id}>
          {item.title}
        </DataLink>
      ))}
    </LinksGroupWrapper>
  );
};
