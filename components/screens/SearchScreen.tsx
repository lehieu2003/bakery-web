'use client';



import { useSearchScreenState } from './search-screen/useSearchScreenState';
import SearchHeader from './search-screen/SearchHeader';
import SearchSortSidebar from './search-screen/SearchSortSidebar';
import SearchResults from './search-screen/SearchResults';

export default function SearchScreen() {
  const ctx = useSearchScreenState();

  return (
    <div className='bg-background min-h-screen'>
      <SearchHeader ctx={ctx} />

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 flex gap-10'>
        <SearchSortSidebar ctx={ctx} />

        <SearchResults ctx={ctx} />
      </div>
    </div>
  );
}
