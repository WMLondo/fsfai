import { FlashList, type FlashListProps, type FlashListRef } from '@shopify/flash-list';
import type { ReactElement, Ref } from 'react';
import { withUniwind } from 'uniwind';

export type ListProps<TItem> = FlashListProps<TItem> & {
  ref?: Ref<FlashListRef<TItem>>;
  className?: string;
  contentContainerClassName?: string;
};

/**
 * Virtualized list (FlashList v2). It positions the items absolutely, so `gap` in the container does not space them: use
 * padding in the item or `ItemSeparatorComponent`.
 */
export const List = withUniwind(FlashList) as unknown as <TItem>(props: ListProps<TItem>) => ReactElement;
