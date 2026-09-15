import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';

// Shared synchronous lock also covers presses before React renders the pending state.
export function useAuthAction<T>(action: (input: T) => Promise<boolean>, onSuccess: () => void) {
  const locked = useRef(false);
  const mutation = useMutation({ mutationFn: action, retry: false, networkMode: 'always',
    onSuccess: success => { if (success) onSuccess(); }, onSettled: () => { locked.current = false; },
  });
  function submit(input: T) {
    if (locked.current) return;
    locked.current = true;
    mutation.mutate(input);
  }
  return { ...mutation, submit };
}
