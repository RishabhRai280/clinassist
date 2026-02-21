"use client";

import React, { useState } from "react";

interface User {
  id: string;
  name: string;
  role: string;
  special: string;
  status: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([
    {
      id: "DR-001",
      name: "Dr. Sakshi Deshmukh",
      role: "Doctor",
      special: "General Practice",
      status: "Active",
    },
    {
      id: "DR-002",
      name: "Dr. Rishabh Rai",
      role: "Doctor",
      special: "Neurology",
      status: "Pending Approval",
    },
    {
      id: "DR-003",
      name: "Dr. Pratik Bhopi",
      role: "Doctor",
      special: "Pulmonology",
      status: "Active",
    },
    {
      id: "PT-101",
      name: "Ranjeet Choudhary",
      role: "Patient",
      special: "-",
      status: "Active",
    },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSpecial, setEditSpecial] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    role: "Doctor",
    special: "",
  });
  const [denyId, setDenyId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleApprove = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: "Active" } : u)),
    );
    showToast(`User ${id} approved.`);
  };

  const handleDeny = (id: string) => {
    setDenyId(id);
  };

  const confirmDeny = () => {
    if (denyId) {
      setUsers((prev) => prev.filter((u) => u.id !== denyId));
      showToast(`User ${denyId} denied and removed.`);
      setDenyId(null);
    }
  };

  const handleStartEdit = (user: User) => {
    setEditingId(user.id);
    setEditName(user.name);
    setEditSpecial(user.special);
  };

  const handleSaveEdit = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, name: editName, special: editSpecial } : u,
      ),
    );
    setEditingId(null);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name) return;
    const prefix = newUser.role === "Doctor" ? "DR" : "PT";
    const newId = `${prefix}-${String(Math.floor(Math.random() * 900) + 100)}`;
    setUsers((prev) => [
      ...prev,
      {
        id: newId,
        name: newUser.name,
        role: newUser.role,
        special: newUser.special || "-",
        status: "Active",
      },
    ]);
    setNewUser({ name: "", role: "Doctor", special: "" });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm"
        >
          {showAddForm ? "Cancel" : "+ Add User"}
        </button>
      </div>

      {/* Add User Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddUser}
          className="bg-indigo-50 border border-indigo-200 rounded-lg p-6 space-y-4"
        >
          <h2 className="font-bold text-slate-800">Add New User</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="border rounded-md p-2 text-sm text-slate-800"
              required
            />
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="border rounded-md p-2 text-sm text-slate-800"
            >
              <option>Doctor</option>
              <option>Patient</option>
            </select>
            <input
              type="text"
              placeholder="Specialty (doctors only)"
              value={newUser.special}
              onChange={(e) =>
                setNewUser({ ...newUser, special: e.target.value })
              }
              className="border rounded-md p-2 text-sm text-slate-800"
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium text-sm"
          >
            Add User
          </button>
        </form>
      )}

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b">
              <th className="p-4 text-sm font-semibold text-slate-600">ID</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Name</th>
              <th className="p-4 text-sm font-semibold text-slate-600">Role</th>
              <th className="p-4 text-sm font-semibold text-slate-600">
                Specialty
              </th>
              <th className="p-4 text-sm font-semibold text-slate-600">
                Status
              </th>
              <th className="p-4 text-sm font-semibold text-slate-600">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr
                key={u.id}
                className="border-b last:border-0 hover:bg-slate-50"
              >
                <td className="p-4 text-sm text-slate-500 font-mono">{u.id}</td>
                <td className="p-4 text-sm font-medium text-slate-800">
                  {editingId === u.id ? (
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="border rounded px-2 py-1 text-sm w-full text-slate-800"
                    />
                  ) : (
                    u.name
                  )}
                </td>
                <td className="p-4 text-sm text-slate-600">
                  <span
                    className={`px-2 py-1 rounded text-xs font-bold ${u.role === "Doctor" ? "bg-indigo-100 text-indigo-800" : "bg-blue-100 text-blue-800"}`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4 text-sm text-slate-600">
                  {editingId === u.id ? (
                    <input
                      type="text"
                      value={editSpecial}
                      onChange={(e) => setEditSpecial(e.target.value)}
                      className="border rounded px-2 py-1 text-sm w-full text-slate-800"
                    />
                  ) : (
                    u.special
                  )}
                </td>
                <td className="p-4">
                  {u.status === "Active" ? (
                    <span className="text-green-600 font-medium text-sm">
                      Active
                    </span>
                  ) : (
                    <span className="text-amber-600 font-medium text-sm">
                      Pending
                    </span>
                  )}
                </td>
                <td className="p-4">
                  {editingId === u.id ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveEdit(u.id)}
                        className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs font-medium"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="text-slate-700 bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded text-xs font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : u.status === "Pending Approval" ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(u.id)}
                        className="text-white bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-xs font-medium"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleDeny(u.id)}
                        className="text-slate-700 bg-slate-200 hover:bg-slate-300 px-3 py-1 rounded text-xs font-medium"
                      >
                        Deny
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleStartEdit(u)}
                      className="text-slate-500 hover:text-slate-700 text-sm font-medium"
                    >
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Toast notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-[100] bg-slate-900 text-white text-sm font-bold px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 max-w-sm animate-pulse">
          {toastMsg}
        </div>
      )}

      {/* Deny Confirmation Modal */}
      {denyId && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
          onClick={() => setDenyId(null)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-bold text-slate-900 mb-2">
              Deny User
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to deny user{" "}
              <span className="font-bold text-slate-700">{denyId}</span>? This
              will remove them from the system.
            </p>
            <div className="flex gap-3">
              <button
                onClick={confirmDeny}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-colors"
              >
                Yes, Deny
              </button>
              <button
                onClick={() => setDenyId(null)}
                className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-colors"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
