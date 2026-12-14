'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useProductFilters, useProducts, useCategories } from '@/hooks/use-products';
import { findCategoryTrailBySlugPath } from '@/lib/category-path';
import { areFilterStateRecordsEqual, buildListingUrlSearchParams, parseListingUrlState } from '@/lib/search-filter-state';
import { Checkbox } from '@/components/ui/checkbox';
import type { ProductFilterGroup, ProductFilterValueOption } from '@/types/api.types';
import { PAGE_SIZE, type SortOption } from './constants';
import type { CategoryScreenProps } from './types';

export function useCategoryScreenState({ slugPath }: CategoryScreenProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialUrlState = useMemo(
    () => parseListingUrlState(new URLSearchParams(searchParams.toString())),
    [searchParams],
  );

  const [keyword, setKeyword] = useState(initialUrlState.search);
  const [sort, setSort] = useState<SortOption>('popular');
  const [subCategoryId, setSubCategoryId] = useState<string>(
    initialUrlState.subCategoryId,
  );
  const [page, setPage] = useState(initialUrlState.page);
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, string[]>
  >(initialUrlState.selectedFilters);
  const [priceMin, setPriceMin] = useState(initialUrlState.minPrice);
  const [priceMax, setPriceMax] = useState(initialUrlState.maxPrice);
  const [inStockOnly, setInStockOnly] = useState(initialUrlState.inStockOnly);

  // Fetch categories and resolve category from slug path.
  const { data: categoriesData } = useCategories();
  const categories = categoriesData || [];
  const categoryTrail = findCategoryTrailBySlugPath(categories, slugPath) || [];
  const categoryData = categoryTrail[categoryTrail.length - 1];
  const parentCategory = categoryTrail[categoryTrail.length - 2];
  const isCategoryResolved = !!categoryData;
  const shouldShowInvalidCategory =
    !!categoriesData && !isCategoryResolved && slugPath.length > 0;

  // Sub-categories from tree
  const subCategories = categoryData?.children || [];

  // Fetch products filtered by category — wait until categories are loaded
  // so we always query with the correct categoryId (never undefined).
  const attributeFilters = Object.entries(selectedFilters)
    .filter(([, valueSlugs]) => valueSlugs.length > 0)
    .map(([attributeSlug, valueSlugs]) => ({
      attributeSlug,
      valueSlugs,
    }));

  const effectiveCategoryId =
    subCategoryId !== 'all' ? subCategoryId : categoryData?.id;

  const { data: productsData, isLoading } = useProducts(
    {
      categoryId: effectiveCategoryId,
      search: keyword || undefined,
      page,
      sort,
      limit: PAGE_SIZE,
      minPrice: priceMin ? Number(priceMin) : undefined,
      maxPrice: priceMax ? Number(priceMax) : undefined,
      inStock: inStockOnly || undefined,
      attributeFilters,
    },
    { enabled: !!effectiveCategoryId },
  );
  const { data: filterData } = useProductFilters(
    { categoryId: effectiveCategoryId },
    { enabled: !!effectiveCategoryId },
  );

  const products = productsData?.products || [];
  const pagination = productsData?.pagination;

  const rawLastSlug = slugPath[slugPath.length - 1] || '';
  const decodedLastSlug = (() => {
    try {
      return decodeURIComponent(rawLastSlug);
    } catch {
      return rawLastSlug;
    }
  })();
  const title = categoryData?.name || decodedLastSlug;
  const subtitle = categoryData?.description || '';
  const filterGroups = filterData?.filters || [];
  const hasActiveFilters =
    !!keyword ||
    inStockOnly ||
    !!priceMin ||
    !!priceMax ||
    Object.values(selectedFilters).some((values) => values.length > 0);

  useEffect(() => {
    const next = parseListingUrlState(
      new URLSearchParams(searchParams.toString()),
    );
    const timer = setTimeout(() => {
      setKeyword((current) =>
        current === next.search ? current : next.search,
      );
      setPage((current) => (current === next.page ? current : next.page));
      setPriceMin((current) =>
        current === next.minPrice ? current : next.minPrice,
      );
      setPriceMax((current) =>
        current === next.maxPrice ? current : next.maxPrice,
      );
      setInStockOnly((current) =>
        current === next.inStockOnly ? current : next.inStockOnly,
      );
      setSubCategoryId((current) =>
        current === next.subCategoryId ? current : next.subCategoryId,
      );
      setSelectedFilters((current) =>
        areFilterStateRecordsEqual(current, next.selectedFilters)
          ? current
          : next.selectedFilters,
      );
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams]);

  useEffect(() => {
    const params = buildListingUrlSearchParams(
      {
        search: keyword,
        page,
        minPrice: priceMin,
        maxPrice: priceMax,
        inStockOnly,
        subCategoryId,
        selectedFilters,
      },
      { includeSubCategory: true },
    );
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [
    inStockOnly,
    keyword,
    page,
    pathname,
    priceMax,
    priceMin,
    router,
    selectedFilters,
    subCategoryId,
  ]);

  const handleSelectSubCategory = (nextId: string) => {
    setSubCategoryId(nextId);
    setPage(1);
  };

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
                setKeyword('');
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
    slugPath,
    router,
    pathname,
    searchParams,
    initialUrlState,
    keyword,
    setKeyword,
    sort,
    setSort,
    subCategoryId,
    setSubCategoryId,
    page,
    setPage,
    selectedFilters,
    setSelectedFilters,
    priceMin,
    setPriceMin,
    priceMax,
    setPriceMax,
    inStockOnly,
    setInStockOnly,
    categoriesData,
    categories,
    categoryTrail,
    categoryData,
    parentCategory,
    isCategoryResolved,
    shouldShowInvalidCategory,
    subCategories,
    attributeFilters,
    effectiveCategoryId,
    productsData,
    isLoading,
    filterData,
    products,
    pagination,
    rawLastSlug,
    decodedLastSlug,
    title,
    subtitle,
    filterGroups,
    hasActiveFilters,
    handleSelectSubCategory,
    renderFilterPanel,
  };
}

export type CategoryScreenState = ReturnType<typeof useCategoryScreenState>;
