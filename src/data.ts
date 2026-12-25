export type Stock = {
  id: string
  name: string
  category: string
  barcode: string
  units: number
  retailPrice: number
}

export type StockLocation = { code: string; description: string }

const products: [string, string][] = [
  ['Green Tea 500ml', 'Drinks'], ['Cola 330ml', 'Drinks'], ['Mineral Water 1L', 'Drinks'],
  ['Instant Noodles', 'Food'], ['Rice 5kg', 'Food'], ['Cooking Oil 1L', 'Food'],
  ['Dish Soap', 'Household'], ['Laundry Powder', 'Household'], ['Tissue Box', 'Household'],
  ['Notebook A5', 'Stationery'], ['Blue Pen', 'Stationery'], ['Marker Set', 'Stationery'],
]

// 60 fake stock items
export const stocks: Stock[] = Array.from({ length: 60 }, (_, i) => {
  const [name, category] = products[i % products.length]
  return {
    id: `ST${String(i + 1).padStart(4, '0')}`,
    name: i < products.length ? name : `${name} #${Math.floor(i / products.length) + 1}`,
    category,
    barcode: String(8850000000000 + i * 137),
    units: (i * 37) % 200,
    retailPrice: 500 + ((i * 731) % 9500),
  }
})

export const categories = [...new Set(stocks.map((s) => s.category))]

const places = ['Main Warehouse', 'Shop Floor', 'Back Room', 'Cold Storage']

// 10,000 fake locations
export const locations: StockLocation[] = Array.from({ length: 10_000 }, (_, i) => ({
  code: `L${String(i + 1).padStart(5, '0')}`,
  description: `${places[i % places.length]} ${Math.floor(i / places.length) + 1}`,
}))
