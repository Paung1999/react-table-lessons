import { stocks } from '../data'

export function Lesson1Basic() {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th className="num">Units</th>
          </tr>
        </thead>
        <tbody>
          {stocks.slice(0, 10).map((stock) => (
            <tr key={stock.id}>
              <td>{stock.id}</td>
              <td>{stock.name}</td>
              <td>{stock.category}</td>
              <td className="num">{stock.units}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
