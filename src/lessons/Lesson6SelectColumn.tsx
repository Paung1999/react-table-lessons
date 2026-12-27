import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { stocks, type Stock } from '../data'

const features = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature, // new
  columnVisibilityFeature, // new
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
})

const helper = createColumnHelper<typeof features, Stock>()
const columns = helper.columns([
  // A display column has no data field, so it needs its own id.
  helper.display({
    id: 'select',
    enableHiding: false,
    header: ({ table }) => (
      <input
        type="checkbox"
        aria-label="Select all rows on this page"
        checked={table.getIsAllPageRowsSelected()}
        ref={(el) => {
          if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
        }}
        onChange={table.getToggleAllPageRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        aria-label={`Select ${row.original.name}`}
        checked={row.getIsSelected()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
  }),
  helper.accessor('id', { header: 'ID' }),
  helper.accessor('name', { header: 'Name', enableHiding: false }),
  helper.accessor('barcode', { header: 'Barcode' }),
  helper.accessor('category', { header: 'Category' }),
  helper.accessor('units', { header: 'Units' }),
])

export function Lesson6SelectColumns() {
  const table = useTable({
    features,
    columns,
    data: stocks,
    getRowId: (stock) => stock.id, // selection is saved by this ID
    globalFilterFn: 'includesString',
    initialState: {
      pagination: { pageIndex: 0, pageSize: 10 },
      columnVisibility: { barcode: false }, // hidden at the start
    },
  })

  const rows = table.getRowModel().rows
  const selectedIds = Object.keys(table.state.rowSelection)

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search stock"
          placeholder="Search"
          value={table.state.globalFilter ?? ''}
          onChange={(e) => table.setGlobalFilter(e.target.value)}
        />
        <span>{selectedIds.length} selected</span>
        <button disabled={selectedIds.length === 0} onClick={() => table.setRowSelection({})}>
          Clear
        </button>
      </div>

      <div className="toolbar">
        {table
          .getAllLeafColumns()
          .filter((column) => column.getCanHide())
          .map((column) => (
            <label key={column.id}>
              <input
                type="checkbox"
                checked={column.getIsVisible()}
                onChange={column.getToggleVisibilityHandler()}
              />{' '}
              {column.id}
            </label>
          ))}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th key={header.id}>
                    <table.FlexRender header={header} />
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                {/* getVisibleCells, not getAllCells: hidden columns are left out */}
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={table.getVisibleLeafColumns().length} className="empty">No stock found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <button disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>Previous</button>
        <span>
          Page {table.state.pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
        </span>
        <button disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>Next</button>
      </div>
    </>
  )
}