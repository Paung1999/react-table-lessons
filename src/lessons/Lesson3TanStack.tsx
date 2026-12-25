import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  useTable,
  filterFn_lessThan,
} from '@tanstack/react-table'
import { categories, stocks, type Stock } from '../data'

// 1. Features: import only what this table needs. Keep this outside the component.
const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString, equalsString: filterFn_equalsString ,lessThan: filterFn_lessThan },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
})

// 2. Columns: describe each column once. Also outside the component.
const helper = createColumnHelper<typeof features, Stock>()
const columns = helper.columns([
  helper.accessor('id', { header: 'ID', sortFn: 'alphanumeric' }),
  helper.accessor('name', { header: 'Name', sortFn: 'alphanumeric' }),
  helper.accessor('barcode', { header: 'Barcode', enableSorting: false }),
  helper.accessor('category', { header: 'Category', filterFn: 'equalsString', sortFn: 'alphanumeric' }),
  helper.accessor('units', { header: 'Units', sortFn: 'basic', filterFn: 'lessThan' }),
  helper.accessor('retailPrice', {
    header: 'Retail price',
    sortFn: 'basic',
    cell: (info) => `${info.getValue().toLocaleString('en-US')} Ks`,
  }),
])

const searchable = ['id', 'name', 'barcode']

export function Lesson3TanStack() {
  // 3. The table: it does the logic, you write the HTML.
  const table = useTable({
    features,
    columns,
    data: stocks,
    getRowId: (stock) => stock.id,
    globalFilterFn: 'includesString',
    getColumnCanGlobalFilter: (column) => searchable.includes(column.id),
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  })

  const rows = table.getRowModel().rows
  const category = table.getColumn('category')!
  const units = table.getColumn('units')!

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search stock"
          placeholder="ID, name or barcode"
          value={table.state.globalFilter ?? ''}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
        />
        <select
          aria-label="Category"
          value={(category.getFilterValue() as string) ?? ''}
          onChange={(e) => category.setFilterValue(e.target.value || undefined)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

       <div>
        <label>
          <input
            type="checkbox"
            checked={units.getFilterValue() !== undefined }
            onChange={(e) => {
              units.setFilterValue(e.target.checked ? 20 : undefined)
            }}
          />
          Low Stock Only
        </label>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  return (
                    <th
                      key={header.id}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                    >
                      {header.column.getCanSort() ? (
                        <button onClick={header.column.getToggleSortingHandler()}>
                          <table.FlexRender header={header} />
                          {sorted === 'asc' ? ' ▲' : sorted === 'desc' ? ' ▼' : ''}
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={columns.length} className="empty">No stock found</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <button disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous</button>
        <span>
          Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())} (
          {table.getFilteredRowModel().rows.length} items)
        </span>
        <button disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next</button>
      </div>
    </>
  )
}
