export default function Settings() {
  return (
    <div>
      <h1 className="text-3xl font-black">Settings</h1>
      <div className="card mt-6 max-w-2xl p-6">
        <h2 className="font-black">Application Preferences</h2>
        <div className="mt-5 space-y-4">
          <label className="flex items-center justify-between rounded-xl bg-[#f8f4ff] p-4">
            Enable notifications
            <input type="checkbox" defaultChecked />
          </label>
          <label className="flex items-center justify-between rounded-xl bg-[#f8f4ff] p-4">
            Auto-save creations
            <input type="checkbox" defaultChecked />
          </label>
        </div>
      </div>
    </div>
  );
}
