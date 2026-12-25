import { useMemo, useState } from "react";
import { categories, stocks, type Stock } from "../data";

type SortKey = "name" | "units" | 'category';
const PAGE_SIZE = 10;

function matches(stock: Stock, search: string) {
  const text = search.trim().toLowerCase();
  return [stock.id, stock.name, stock.barcode].some((value) =>
    value.toLowerCase().includes(text),
  );
}

export function Lesson2Filter() {
  // State holds only what the user chose.
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: "name",
    desc: false,
  });
  const [page, setPage] = useState(0);
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // The rows are calculated from that state: filter, then sort.
  const rows = useMemo(() => {
    const direction = sort.desc ? -1 : 1;
    return stocks
      .filter(
        (s) =>
          matches(s, search) &&
          (!category || s.category === category) &&
          (!lowStockOnly || s.units < 20),
      )
      .sort((a, b) => {
        let result = 0
       if(sort.key === 'units'){
        a.units - b.units
       } else if(sort.key === 'category'){
        result = a.category.localeCompare(b.category)
       }else{
        result = a.name.localeCompare(b.name)
       }
       return direction * result
      });
  }, [search, category, sort, lowStockOnly]);

  // Paging comes last, so it cuts the filtered and sorted list.
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    setSort((old) => ({ key, desc: old.key === key ? !old.desc : false }));
    setPage(0);
  }

  const arrow = (key: SortKey) =>
    sort.key === key ? (sort.desc ? " ▼" : " ▲") : "";

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          aria-label="Search stock"
          placeholder="ID, name or barcode"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(0);
          }}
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
            checked={lowStockOnly}
            onChange={(e) => {
              setLowStockOnly(e.target.checked);
              setPage(0);
            }}
          />
          Low Stock Only
        </label>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>
                <button onClick={() => toggleSort("name")}>
                  Name{arrow("name")}
                </button>
              </th>
              <th>
                <button onClick={()=>toggleSort('category')}>
                  Category{arrow('category')}
                </button>
              </th>
              <th className="num">
                <button onClick={() => toggleSort("units")}>
                  Units{arrow("units")}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.name}</td>
                <td>{s.category}</td>
                <td className="num">{s.units}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="empty">
                  No stock found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <button disabled={page === 0} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {page + 1} of {pageCount} ({rows.length} items)
        </span>
        <button
          disabled={page + 1 >= pageCount}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
