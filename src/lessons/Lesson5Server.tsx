import { useEffect, useState } from 'react'
import { fetchStocks, type StockPage, type StockQuery } from '../fakeApi'

const PAGE_SIZE = 10

export function Lesson5Server() {
  const [input, setInput] = useState('')
  const [query, setQuery] = useState<StockQuery>({
    search: '', sortBy: 'name', desc: false, page: 0, pageSize: PAGE_SIZE,lowStockOnly:false
  })
  const [result, setResult] = useState<StockPage>({ rows: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Debounce: wait until typing stops for 300ms, then search from page 1.
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((old) => (old.search === input ? old : { ...old, search: input, page: 0 }))
    }, 300)
    return () => clearTimeout(timer)
  }, [input])

  // Fetch when the query changes. Cleanup cancels the old request,
  // so a slow old answer can never replace a newer one.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchStocks(query, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setResult(data)
        setLoading(false)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setError('Could not load stock. Please try again.')
        setLoading(false)
      })
    return () => controller.abort()
  }, [query])

  const pageCount = Math.max(1, Math.ceil(result.total / PAGE_SIZE))

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search stock"
          placeholder="ID, name or barcode"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button onClick={() => setQuery((q) => ({ ...q, sortBy: 'units', desc: !q.desc, page: 0 }))}>
          Sort by units
        </button>
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            checked={query.lowStockOnly}
            onChange={(e) => {
               const checked = e.target.checked
              setQuery((q)=>({...q,lowStockOnly: checked , page:0}))
            }}
          />
          Low Stock Only
        </label>
      </div>

      {error && <p role="alert">{error}</p>}
      <div className={loading ? 'table-wrap busy' : 'table-wrap'} aria-busy={loading}>
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th className="num">Units</th></tr>
          </thead>
          <tbody>
            {result.rows.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td className="num">{s.units}</td>
              </tr>
            ))}
            {result.rows.length === 0 && (
              <tr><td colSpan={3} className="empty">{loading ? 'Loading…' : 'No stock found'}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button disabled={loading || query.page === 0} onClick={() => setQuery((q) => ({ ...q, page: q.page - 1 }))}>Previous</button>
        <span>Page {query.page + 1} of {pageCount} ({result.total} items)</span>
        <button disabled={loading || query.page + 1 >= pageCount} onClick={() => setQuery((q) => ({ ...q, page: q.page + 1 }))}>Next</button>
      </div>
    </>
  )
}
