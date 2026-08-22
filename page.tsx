"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Entry = { id: string; name: string; phone: string; created_at: string };
type UserRow = {
  id: string;
  username: string;
  phone: string;
  is_disabled: boolean;
  created_at: string;
  entries: Entry[];
};
type Pinned = { id: string; name: string; phone: string };

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<"users" | "pinned" | "settings">("users");
  const [users, setUsers] = useState<UserRow[]>([]);
  const [pinned, setPinned] = useState<Pinned[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    const [uRes, pRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/pinned"),
    ]);
    if (uRes.status === 401 || pRes.status === 401) {
      router.push("/admin");
      return;
    }
    const uData = await uRes.json();
    const pData = await pRes.json();
    setUsers(uData.users ?? []);
    setPinned(pData.pinned ?? []);
    setLoading(false);
  }

  async function toggleDisable(user: UserRow) {
    await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id, is_disabled: !user.is_disabled }),
    });
    load();
  }

  async function deleteUser(user: UserRow) {
    if (!confirm(`Delete user "${user.username}" and all their entries? This can't be undone.`)) return;
    await fetch("/api/admin/users", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: user.id }),
    });
    load();
  }

  async function deleteEntry(entryId: string) {
    await fetch("/api/admin/entries", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entryId }),
    });
    load();
  }

  async function editEntry(entry: Entry) {
    const name = prompt("Name", entry.name);
    if (name === null) return;
    const phone = prompt("Phone", entry.phone);
    if (phone === null) return;
    setError(null);
    const res = await fetch("/api/admin/entries", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id, name, phone }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error);
      return;
    }
    load();
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin");
  }

  const totalEntries = users.reduce((sum, u) => sum + u.entries.length, 0);

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Local VCF — Admin</h1>
          <p className="text-sm text-gray-500">
            {users.length} users · {totalEntries} directory entries · {pinned.length} pinned numbers
          </p>
        </div>
        <div className="flex gap-3">
          <a
            href="/api/admin/download"
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-white font-medium hover:bg-brand-700 transition text-sm"
          >
            Download .vcf
          </a>
          <button onClick={handleLogout} className="text-sm text-gray-500 underline">
            Log out
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {(["users", "pinned", "settings"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t ? "border-brand-600 text-brand-700" : "border-transparent text-gray-500"
            }`}
          >
            {t === "users" ? "Users & Entries" : t === "pinned" ? "Pinned Numbers" : "Settings"}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      {loading && <p className="text-gray-500 text-sm">Loading…</p>}

      {!loading && tab === "users" && (
        <div className="space-y-4">
          {users.map((u) => (
            <div key={u.id} className="border border-gray-200 rounded-xl p-4 bg-white">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-medium">
                    {u.username}{" "}
                    {u.is_disabled && (
                      <span className="text-xs text-red-600 font-normal">(disabled)</span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500">{u.phone}</p>
                </div>
                <div className="flex gap-3 text-sm">
                  <button onClick={() => toggleDisable(u)} className="text-amber-700 underline">
                    {u.is_disabled ? "Enable" : "Disable"}
                  </button>
                  <button onClick={() => deleteUser(u)} className="text-red-600 underline">
                    Delete user
                  </button>
                </div>
              </div>
              {u.entries.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {u.entries.map((e) => (
                    <div
                      key={e.id}
                      className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2"
                    >
                      <span>
                        {e.name} — {e.phone}
                      </span>
                      <span className="flex gap-3">
                        <button onClick={() => editEntry(e)} className="text-brand-700 underline">
                          Edit
                        </button>
                        <button onClick={() => deleteEntry(e.id)} className="text-red-600 underline">
                          Delete
                        </button>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">No directory entry yet</p>
              )}
            </div>
          ))}
          {users.length === 0 && <p className="text-sm text-gray-500">No users yet.</p>}
        </div>
      )}

      {!loading && tab === "pinned" && <PinnedTab pinned={pinned} reload={load} />}
      {!loading && tab === "settings" && <SettingsTab />}
    </main>
  );
}

function PinnedTab({ pinned, reload }: { pinned: Pinned[]; reload: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/pinned", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    });
    if (!res.ok) {
      const d = await res.json();
      setError(d.error);
      return;
    }
    setName("");
    setPhone("");
    reload();
  }

  async function remove(id: string) {
    await fetch("/api/admin/pinned", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    reload();
  }

  return (
    <div>
      <p className="text-sm text-gray-600 mb-4">
        These numbers are always included in every .vcf export, in addition to member entries.
      </p>
      <form onSubmit={add} className="flex gap-2 mb-6">
        <input
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
          placeholder="+15551234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <button className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm">Add</button>
      </form>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      <div className="space-y-2">
        {pinned.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2 bg-white text-sm"
          >
            <span>
              {p.name} — {p.phone}
            </span>
            <button onClick={() => remove(p.id)} className="text-red-600 underline">
              Remove
            </button>
          </div>
        ))}
        {pinned.length === 0 && <p className="text-sm text-gray-500">No pinned numbers yet.</p>}
      </div>
    </div>
  );
}

function SettingsTab() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [target, setTarget] = useState(100);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, target_contacts: target }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <form onSubmit={save} className="space-y-4 max-w-md">
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">Directory title</span>
        <input
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Local VCF"
        />
      </label>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">Description</span>
        <textarea
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
      </label>
      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1">
          Target contact count (10–2000)
        </span>
        <input
          type="number"
          min={10}
          max={2000}
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
          value={target}
          onChange={(e) => setTarget(Number(e.target.value))}
        />
      </label>
      <button className="rounded-lg bg-brand-600 text-white px-4 py-2.5 font-medium">
        Save settings
      </button>
      {saved && <p className="text-sm text-green-600">Saved.</p>}
    </form>
  );
}
