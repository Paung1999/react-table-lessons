import { stocks, type Stock } from './data'

export type StockQuery = {
  search: string
  sortBy: 'name' | 'units'
  desc: boolean
  page: number
  pageSize: number
  lowStockOnly:boolean
}
export type StockPage = { rows: Stock[]; total: number }

// Acts like a slow backend. In a real app, replace the body with fetch(url, { signal }).
export function fetchStocks(query: StockQuery, signal: AbortSignal): Promise<StockPage> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const text = query.search.trim().toLowerCase()
      const found = stocks
        .filter((s) => [s.id, s.name, s.barcode].some((v) => v.toLowerCase().includes(text)) && (!query.lowStockOnly || s.units < 20))
        .sort((a, b) => {
          const result = query.sortBy === 'units' ? a.units - b.units : a.name.localeCompare(b.name)
          return query.desc ? -result : result
        })
      const start = query.page * query.pageSize
      resolve({ rows: found.slice(start, start + query.pageSize), total: found.length })
    }, 400)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}
