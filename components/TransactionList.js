import { formatMoney } from "@/lib/format";

export default function TransactionList({ transactions, onDelete, onEdit }) {
  if (!transactions.length) {
    return <p className="muted">No transactions yet.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Category</th>
            <th>Description</th>
            <th className="right">Amount</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>{transaction.transaction_date}</td>
              <td>{transaction.type}</td>
              <td>{transaction.category_name || "Uncategorized"}</td>
              <td>{transaction.description || "-"}</td>
              <td className="right">{formatMoney(transaction.amount)}</td>
              <td className="right">
                <div className="item-actions">
                  <button className="secondary" onClick={() => onEdit(transaction)} type="button">
                    Edit
                  </button>
                <button className="secondary danger" onClick={() => onDelete(transaction.id)} type="button">
                  Delete
                </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
