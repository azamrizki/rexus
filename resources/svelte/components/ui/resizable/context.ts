/**
 * define import
 */
import type { ResizableGroup } from '@/svelte/composables/useResizable.svelte';

import { createContext } from 'svelte';

/**
 * define export
 */
export const [getResizableGroupContext, setResizableGroupContext] = createContext<ResizableGroup>();
