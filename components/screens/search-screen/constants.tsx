import { TrendingDown, TrendingUp, ArrowDownUp } from 'lucide-react';

export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'newest';

// Search results are paginated server-side; 24 keeps the grid from growing
// unbounded while still covering most queries on a single page.
export const SEARCH_PAGE_SIZE = 24;

export const SORT_OPTIONS: {
  value: SortOption;
  label: string;
  icon: React.ReactNode;
}[] = [
  { value: 'popular', label: 'Phổ biến nhất', icon: <TrendingUp size={14} /> },
  { value: 'newest', label: 'Mới nhất', icon: <ArrowDownUp size={14} /> },
  { value: 'price-asc', label: 'Giá tăng dần', icon: <TrendingUp size={14} /> },
  {
    value: 'price-desc',
    label: 'Giá giảm dần',
    icon: <TrendingDown size={14} />,
  },
];

export const PLACEHOLDER_BLUR =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgZmlsbD0iI2YxZjVmOSIvPjwvc3ZnPg==';
