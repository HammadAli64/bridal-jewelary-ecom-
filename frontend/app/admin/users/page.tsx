"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api, UserListItem } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.admin.users().then(setUsers).catch(() => setUsers([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="font-serif text-2xl text-cream-100 mb-8">Users</h1>
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-14 bg-charcoal-700 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <p className="text-cream-300/80">No users yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-charcoal-700 text-cream-300/80 text-sm">
                <th className="pb-3 pr-4">ID</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <motion.tr
                  key={u.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-b border-charcoal-700/50"
                >
                  <td className="py-3 pr-4 text-cream-100">{u.id}</td>
                  <td className="py-3 pr-4 text-cream-200">{u.email}</td>
                  <td className="py-3 pr-4 text-cream-200">{u.full_name}</td>
                  <td className="py-3 text-cream-300/80 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
