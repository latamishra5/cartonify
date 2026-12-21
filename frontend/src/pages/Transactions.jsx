import { useEffect, useState } from "react";

import { APPWRITE_CONFIG, databases, Query } from "../api/appwrite.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    databases
      .listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.transactionsCollectionId, [
        Query.equal("userId", user.id),
        Query.orderDesc("$createdAt")
      ])
      .then((response) => {
        setTransactions(
          response.documents.map((doc) => ({
            transactionId: doc.transactionId,
            orderId: doc.orderId,
            amount: doc.amount,
            status: doc.status,
            downloadAccess: Boolean(doc.downloadAccess),
            date: new Date(doc.$createdAt).toLocaleString()
          }))
        );
      })
      .catch((err) => setError(err.message || "Unable to load transactions."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div>
      <h1 className="text-3xl font-black">Transactions</h1>
      <p className="mt-2 text-toon-muted">Payment history and download access status.</p>
      {error && <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      <div className="card mt-6 overflow-hidden">
        {loading ? (
          <div className="p-6">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="p-8 text-center text-toon-muted">No transactions yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#f8f4ff]">
                <tr>
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Download Access</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item.transactionId} className="border-t border-[#eee8f8]">
                    <td className="p-4 font-bold">{item.transactionId}</td>
                    <td className="p-4">{item.date}</td>
                    <td className="p-4">₹{(item.amount / 100).toFixed(2)}</td>
                    <td className="p-4 text-emerald-600">{item.status}</td>
                    <td className="p-4">{item.downloadAccess ? "Unlocked" : "Locked"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
