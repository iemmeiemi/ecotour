import { useQueries, useQuery } from '@tanstack/react-query';
import { useRuntime } from '../../providers/session';

export function useDiscoveryCatalog(enabled = true) {
  const { api } = useRuntime();
  const communities = useQuery({ queryKey: ['public', 'communities'], queryFn: ({ signal }) => api.communities(signal), enabled });
  const missions = useQuery({ queryKey: ['public', 'missions'], queryFn: ({ signal }) => api.missions(signal), enabled });
  const collections = useQuery({ queryKey: ['public', 'collections'], queryFn: ({ signal }) => api.collections(signal), enabled });
  const publishedCollections = collections.data?.filter(item => item.status === 'PUBLISHED') ?? [];
  const links = useQueries({ queries: publishedCollections.map(collection => ({
    queryKey: ['public', 'collections', collection.id, 'missions'],
    queryFn: ({ signal }: { signal: AbortSignal }) => api.collectionMissions(collection.id, signal), enabled,
  })) });
  const collectionLinks = new Map(publishedCollections.flatMap((collection, index) => {
    const data = links[index].data;
    return data ? [[collection.id, data] as const] : [];
  }));
  return { communities, missions, collections, links, publishedCollections, collectionLinks };
}
