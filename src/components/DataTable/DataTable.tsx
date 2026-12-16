import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type OnChangeFn,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { IconButton } from '../Button'
import { Checkbox } from '../Checkbox'
import { Skeleton } from '../Skeleton'

declare module '@tanstack/react-table' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    align?: 'start' | 'end'
    /** Fixed width, e.g. '8rem'. */
    width?: string
    /** Extra classes for body cells in this column. */
    cellClassName?: string
  }
}

export interface DataTableProps<T> {
  /** Accessible name for the table, e.g. "Service identities". */
  'aria-label': string
  data: T[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[]
  getRowId: (row: T) => string
  /** Label used for each row's selection checkbox, e.g. the row's name. */
  getRowLabel?: (row: T) => string

  /** Show a checkbox column for multi-row selection. */
  selectable?: boolean
  rowSelection?: RowSelectionState
  onRowSelectionChange?: OnChangeFn<RowSelectionState>

  sorting?: SortingState
  onSortingChange?: OnChangeFn<SortingState>
  initialSorting?: SortingState

  /** Free-text filter applied across all filterable columns. */
  globalFilter?: string
  columnFilters?: ColumnFiltersState

  pageSize?: number
  isLoading?: boolean
  /** Rendered in place of rows when there's nothing to show. */
  emptyState?: ReactNode
  className?: string
}

/**
 * Data table with sorting, filtering, selection and pagination.
 *
 * TanStack Table owns the *state logic* (sort order, filtered rows, page
 * slices, selection map). This component owns everything visible: semantic
 * table markup, `aria-sort`, accessible checkboxes, density and styling.
 * Filtering inputs live outside the table so screens can compose their own
 * toolbars; pass the values in via `globalFilter` / `columnFilters`.
 */
export function DataTable<T>({
  data,
  columns,
  getRowId,
  getRowLabel,
  selectable,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  sorting: sortingProp,
  onSortingChange,
  initialSorting = [],
  globalFilter,
  columnFilters,
  pageSize = 10,
  isLoading,
  emptyState,
  className,
  ...aria
}: DataTableProps<T>) {
  // Support both controlled and uncontrolled sorting/selection.
  const [sortingState, setSortingState] = useState<SortingState>(initialSorting)
  const [selectionState, setSelectionState] = useState<RowSelectionState>({})
  const sorting = sortingProp ?? sortingState
  const rowSelection = rowSelectionProp ?? selectionState

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table returns non-memoizable functions by design
  const table = useReactTable({
    data,
    columns,
    getRowId,
    state: { sorting, rowSelection, globalFilter, columnFilters },
    onSortingChange: onSortingChange ?? setSortingState,
    onRowSelectionChange: onRowSelectionChange ?? setSelectionState,
    enableRowSelection: selectable,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  })

  const rows = table.getRowModel().rows
  const visibleColumnCount = columns.length + (selectable ? 1 : 0)
  const { pageIndex } = table.getState().pagination
  const total = table.getFilteredRowModel().rows.length
  const first = total === 0 ? 0 : pageIndex * pageSize + 1
  const last = Math.min(total, (pageIndex + 1) * pageSize)
  const selectedCount = Object.keys(rowSelection).filter((id) => rowSelection[id]).length

  return (
    <div className={cn('overflow-hidden rounded-lg border border-line bg-surface', className)}>
      <div className="overflow-x-auto">
        <table {...aria} aria-busy={isLoading || undefined} className="w-full border-collapse text-sm">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {selectable && (
                  <th scope="col" className="h-8 w-10 border-b border-line bg-surface-sunken pl-3">
                    <Checkbox
                      aria-label="Select all rows on this page"
                      isSelected={table.getIsAllPageRowsSelected()}
                      isIndeterminate={table.getIsSomePageRowsSelected()}
                      onChange={(v) => table.toggleAllPageRowsSelected(v)}
                      isDisabled={isLoading || rows.length === 0}
                    />
                  </th>
                )}
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  const canSort = header.column.getCanSort()
                  const meta = header.column.columnDef.meta
                  const label = header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : canSort ? 'none' : undefined}
                      style={{ width: meta?.width }}
                      className={cn(
                        'h-8 whitespace-nowrap border-b border-line bg-surface-sunken px-3 font-mono text-2xs font-medium uppercase tracking-label text-fg-muted',
                        meta?.align === 'end' ? 'text-right' : 'text-left',
                      )}
                    >
                      {canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            'group -mx-1.5 inline-flex h-6 items-center gap-1 rounded-xs px-1.5 uppercase outline-none hover:bg-surface-hover hover:text-fg focus-visible:focus-outline',
                            sorted && 'text-fg',
                            meta?.align === 'end' && 'flex-row-reverse',
                          )}
                        >
                          {label}
                          {sorted === 'asc' ? (
                            <ArrowUp aria-hidden className="size-3" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown aria-hidden className="size-3" />
                          ) : (
                            <ChevronsUpDown aria-hidden className="size-3 opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-60" />
                          )}
                        </button>
                      ) : (
                        label
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: Math.min(pageSize, 6) }, (_, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  {Array.from({ length: visibleColumnCount }, (_, j) => (
                    <td key={j} className="h-11 px-3">
                      <Skeleton className={j === 0 && selectable ? 'size-4' : j === (selectable ? 1 : 0) ? 'w-32' : 'w-16'} />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={visibleColumnCount}>{emptyState ?? <p className="p-8 text-center text-fg-muted">No results</p>}</td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  aria-selected={selectable ? row.getIsSelected() : undefined}
                  className={cn(
                    'border-b border-line transition-colors last:border-0 hover:bg-row-hover',
                    row.getIsSelected() && 'bg-accent-subtle hover:bg-accent-subtle-hover [&>td:first-child]:indicator-start',
                  )}
                >
                  {selectable && (
                    <td className="h-11 w-10 pl-3">
                      <Checkbox
                        aria-label={`Select ${getRowLabel?.(row.original) ?? row.id}`}
                        isSelected={row.getIsSelected()}
                        onChange={(v) => row.toggleSelected(v)}
                        isDisabled={!row.getCanSelect()}
                      />
                    </td>
                  )}
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta
                    return (
                      <td
                        key={cell.id}
                        className={cn(
                          'h-11 whitespace-nowrap px-3 text-fg',
                          meta?.align === 'end' && 'text-right',
                          meta?.cellClassName,
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {!isLoading && total > 0 && (
        <div className="flex h-11 items-center justify-between gap-4 border-t border-line bg-surface-sunken px-3 text-xs text-fg-muted">
          <span aria-live="polite">{selectable && selectedCount > 0 ? `${selectedCount} selected` : ''}</span>
          <div className="flex items-center gap-3">
            <span className="font-mono tabular-nums">
              {first}–{last} of {total}
            </span>
            <div className="flex gap-1">
              <IconButton
                aria-label="Previous page"
                size="sm"
                variant="secondary"
                icon={<ChevronLeft />}
                onPress={() => table.previousPage()}
                isDisabled={!table.getCanPreviousPage()}
              />
              <IconButton
                aria-label="Next page"
                size="sm"
                variant="secondary"
                icon={<ChevronRight />}
                onPress={() => table.nextPage()}
                isDisabled={!table.getCanNextPage()}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
