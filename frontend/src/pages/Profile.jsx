import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-3xl font-black">Profile</h1>
      <div className="card mt-6 max-w-xl p-6">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#ffd96a] to-[#6f42e8] text-3xl font-black text-white">
          {user?.name?.slice(0, 1)}
        </div>
        <h2 className="mt-4 text-2xl font-black">{user?.name}</h2>
        <p className="text-toon-muted">{user?.email}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#f8f4ff] p-4"><strong>Credits</strong><br />{user?.credits}</div>
          <div className="rounded-xl bg-[#f8f4ff] p-4"><strong>Access</strong><br />{user?.accessRights}</div>
        </div>
      </div>
    </div>
  );
}
