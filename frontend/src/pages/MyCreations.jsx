import { Download, Lock } from "lucide-react";
import { useEffect, useState } from "react";

import {
  APPWRITE_CONFIG,
  databases,
  getFileDownloadUrl,
  getFilePreviewUrl,
  Query
} from "../api/appwrite.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function MyCreations() {
  const { user } = useAuth();
  const [creations, setCreations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    databases
      .listDocuments(APPWRITE_CONFIG.databaseId, APPWRITE_CONFIG.creationsCollectionId, [
        Query.equal("userId", user.id),
        Query.orderDesc("$createdAt")
      ])
      .then((response) => {
        setCreations(
          response.documents.map((doc) => {
            const displayFileId = doc.downloadUnlocked
              ? doc.outputFileId
              : doc.previewFileId || doc.outputFileId;
            return {
              id: doc.$id,
              originalUrl: getFilePreviewUrl(doc.originalFileId),
              cartoonUrl: getFilePreviewUrl(displayFileId),
              downloadUrl: getFileDownloadUrl(doc.outputFileId),
              style: doc.style,
              date: new Date(doc.$createdAt).toLocaleString(),
              downloadUnlocked: Boolean(doc.downloadUnlocked)
            };
          })
        );
      })
      .catch((err) => setError(err.message || "Unable to load creations."))
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div>
      <h1 className="text-3xl font-black">My Creations</h1>
      <p className="mt-2 text-toon-muted">All previously generated cartoon images.</p>
      {error && <div className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="card mt-6 p-6">Loading creations...</div>
      ) : creations.length === 0 ? (
        <div className="card mt-6 p-8 text-center text-toon-muted">No creations yet. Cartoonify an image to see it here.</div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {creations.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="grid grid-cols-2 gap-3">
                <img src={item.originalUrl} alt="Original" className="aspect-square rounded-xl object-cover" />
                <img src={item.cartoonUrl} alt="Cartoonized" className="aspect-square rounded-xl object-cover" />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="font-bold">{item.style}</p>
                  <p className="text-xs text-toon-muted">{item.date}</p>
                </div>
                {item.downloadUnlocked ? (
                  <a href={item.downloadUrl} download className="rounded-xl bg-[#6f42e8] p-3 text-white" title="Download">
                    <Download className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="rounded-xl bg-[#f1ecff] p-3 text-[#6f42e8]" title="Payment required to download">
                    <Lock className="h-4 w-4" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
