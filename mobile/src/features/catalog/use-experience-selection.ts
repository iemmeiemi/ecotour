import { useQuery } from '@tanstack/react-query';
import { useRuntime } from '../../providers/session';
import type { EcoTourApi } from '../../services/api/ecotour';

export function useExperienceSelection(experienceId: string, occurrenceId: string, quantity: number, enabled: boolean, preview?: Pick<EcoTourApi, 'experience' | 'occurrence'>) {
  const { api } = useRuntime();
  const source = preview ?? api;
  return useQuery({ queryKey: [preview ? 'sample' : 'public', 'experience-selection', experienceId, occurrenceId, quantity], enabled, staleTime: 0, retry: false,
    queryFn: async ({ signal }) => ({ experience: await source.experience(experienceId, signal), occurrence: await source.occurrence(occurrenceId, signal) }),
  });
}
