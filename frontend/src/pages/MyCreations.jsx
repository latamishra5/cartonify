import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import api, { assetUrl } from "../api/client.js";

export default function MyCreations() {
  const [creations, setCreations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/image/creations").then((response) => setCreations(response.data.creations)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-black">My Creations</h1>
      <p className="mt-2 text-toon-muted">All previously generated cartoon images.</p>
      {loading ? (
        <div className="card mt-6 p-6">Loading creations...</div>
      ) : creations.length === 0 ? (
        <div className="card mt-6 p-8 text-center text-toon-muted">No creations yet. Cartoonify an image to see it here.</div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {creations.map((item) => (
            <div key={item.id} className="card p-4">
              <div className="grid grid-cols-2 gap-3">
                <img src={assetUrl(item.originalUrl)} className="aspect-square rounded-xl object-cover" />
                <img src={assetUrl(item.cartoonUrl)} className="aspect-square rounded-xl object-cover" />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="font-bold">{item.style}</p>
                  <p className="text-xs text-toon-muted">{item.date}</p>
                </div>
                <a href={assetUrl(item.cartoonUrl)} download className="rounded-xl bg-[#6f42e8] p-3 text-white">
                  <Download className="h-4 w-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
