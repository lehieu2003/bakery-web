'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { useProductFilters, useProducts } from '@/hooks/use-products';
import { areFilterStateRecordsEqual, buildListingUrlSearchParams, parseListingUrlState } from '@/lib/search-filter-state';
import { Checkbox } from '@/components/ui/checkbox';
import type { Product, ProductFilterGroup, ProductFilterValueOption } from '@/types/api.types';
import { SEARCH_PAGE_SIZE, type SortOption } from './constants';

export function useSearchScreenState() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialState = parseListingUrlState(
    new URLSearchParams(searchParams.toString()),
  );

  const [inputValue, setInputValue] = useState(initialState.search);
  const [query, setQuery] = useState(initialState.search);
  const [sort, setSort] = useState<SortOption>('popular');
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >(initialState.selectedFilters);
  const [priceMin, setPriceMin] = useState(initialState.minPrice);
  const [priceMax, setPriceMax] = useState(initialState.maxPrice);
  const [inStockOnly, setInStockOnly] = useState(initialState.inStockOnly);
  const [page, setPage] = useState(initialState.page);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync URL param → input when navigating here
  useEffect(() => {
    const next = parseListingUrlState(
      new URLSearchParams(searchParams.toString()),
    );
    const timer = setTimeout(() => {
      setQuery(next.search);
      setPage((current) => (current === next.page ? current : next.page));
      setPriceMin(next.minPrice);
      setPriceMax(next.maxPrice);
      setInStockOnly(next.inStockOnly);
      setSelectedFilters((current) =>
        areFilterStateRecordsEqual(current, next.selectedFilters)
          ? current
          : next.selectedFilters,
      );
      setInputValue((current) => {
        const isUserTypingAhead =
          next.search === query && current.trim() !== query;
        return isUserTypingAhead ? current : next.search;
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [query, searchParams]);

  const attributeFilters = Object.entries(selectedFilters)
    .filter(([, valueSlugs]) => valueSlugs.length > 0)
    .map(([attributeSlug, valueSlugs]) => ({
      attributeSlug,
      valueSlugs,
    }));

  const { data, isLoading } = useProducts(
    {
      search: query || undefined,
      page,
      sort,
      limit: SEARCH_PAGE_SIZE,
      minPrice: priceMin ? Number(priceMin) : undefined,
      maxPrice: priceMax ? Number(priceMax) : undefined,
      inStock: inStockOnly || undefined,
      attributeFilters,
    },
    {
      enabled:
        query.length >= 1 ||
        !!priceMin ||
        !!priceMax ||
        inStockOnly ||
        attributeFilters.length > 0,
    },
  );
  const { data: filterData } = useProductFilters();
  const pagination = data?.pagination;
  const rawProducts = (data?.products ?? []) as Product[];

  // Sorting is applied server-side so it spans every page of results.
  const products = rawProducts.filter((p: Product) => p.isActive);
  const filterGroups = filterData?.filters || [];
  const hasActiveFilters =
    !!priceMin ||
    !!priceMax ||
    inStockOnly ||
    Object.values(selectedFilters).some((value) => value.length > 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const trimmed = e.target.value.trim();
      setQuery(trimmed);
      setPage(1);
    }, 350);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    setQuery(trimmed);
    setPage(1);
  };

  useEffect(() => {
    const params = buildListingUrlSearchParams({
      search: query,
      page,
      minPrice: priceMin,
      maxPrice: priceMax,
      inStockOnly,
      selectedFilters,
      subCategoryId: 'all',
    });
    const url = params.toString();
    router.replace(url ? `/search?${url}` : '/search', { scroll: false });
  }, [inStockOnly, page, priceMax, priceMin, query, router, selectedFilters]);

  const renderFilterPanel = () => (
    <div className='space-y-6'>
      <div>
        <div className='mb-2 flex items-center justify-between'>
          <p className='text-xs font-bold uppercase tracking-widest text-foreground'>
            Bộ lọc nhanh
          </p>
          {hasActiveFilters && (
            <button
              onClick={() => {
                setSelectedFilters({});
                setPriceMin('');
                setPriceMax('');
                setInStockOnly(false);
                setPage(1);
              }}
              className='text-xs font-medium text-primary'
            >
              Xóa lọc
            </button>
          )}
        </div>

        <div className='grid grid-cols-2 gap-2'>
          <input
            type='number'
            inputMode='numeric'
            value={priceMin}
            onChange={(event) => {
              setPriceMin(event.target.value);
              setPage(1);
            }}
            placeholder={
              filterData?.priceRange?.min
                ? String(Number(filterData.priceRange.min))
                : 'Từ giá'
            }
            className='h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-primary'
          />
          <input
            type='number'
            inputMode='numeric'
            value={priceMax}
            onChange={(event) => {
              setPriceMax(event.target.value);
              setPage(1);
            }}
            placeholder={
              filterData?.priceRange?.max
                ? String(Number(filterData.priceRange.max))
                : 'Đến giá'
            }
            className='h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-primary'
          />
        </div>

        <button
          onClick={() => {
            setInStockOnly((value) => !value);
            setPage(1);
          }}
          className={`mt-3 flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition-colors ${
            inStockOnly
              ? 'border-primary bg-primary/10 text-primary'
              : 'border-border text-muted-foreground hover:text-foreground'
          }`}
        >
          Chỉ hiện còn hàng
          <span className='text-xs font-semibold'>
            {inStockOnly ? 'ON' : 'OFF'}
          </span>
        </button>
      </div>

      {filterGroups.map((group: ProductFilterGroup) => {
        const selectedValueSlugs = selectedFilters[group.slug] || [];
        return (
          <div key={group.id}>
            <p className='mb-2.5 text-xs font-bold uppercase tracking-widest text-foreground'>
              {group.name}
            </p>
            <div className='space-y-2'>
              {group.values.map((value: ProductFilterValueOption) => {
                const active = selectedValueSlugs.includes(value.slug);
                return (
                  <label
                    key={value.id}
                    className='flex cursor-pointer items-center justify-between gap-3 rounded-md px-1 py-1 text-sm text-foreground transition-colors hover:bg-secondary/60'
                  >
                    <div className='flex items-center gap-2.5'>
                      <Checkbox
                        checked={active}
                        onCheckedChange={(checked) => {
                          const isChecked = checked === true;
                          setSelectedFilters((prev) => {
                            const current = prev[group.slug] || [];
                            const nextValues = isChecked
                              ? [...current, value.slug]
                              : current.filter((slug) => slug !== value.slug);
                            return {
                              ...prev,
                              [group.slug]: nextValues,
                            };
                          });
                          setPage(1);
                        }}
                      />
                      <span className='text-sm'>{value.label || value.value}</span>
                    </div>
                    <span className='text-xs text-muted-foreground'>
                      ({value.productCount})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );

  return {
    searchParams,
    router,
    initialState,
    inputValue,
    setInputValue,
    query,
    setQuery,
    sort,
    setSort,
    selectedFilters,
    setSelectedFilters,
    priceMin,
    setPriceMin,
    priceMax,
    setPriceMax,
    inStockOnly,
    setInStockOnly,
    page,
    setPage,
    debounceRef,
    attributeFilters,
    data,
    isLoading,
    filterData,
    pagination,
    rawProducts,
    products,
    filterGroups,
    hasActiveFilters,
    handleInputChange,
    handleSubmit,
    renderFilterPanel,
  };
}

export type SearchScreenState = ReturnType<typeof useSearchScreenState>;
