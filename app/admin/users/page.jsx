"use client";

import React, { useContext, useEffect, useState, useMemo } from "react";
import { useUser } from "@clerk/nextjs";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Search, Edit, RefreshCw, Filter, Shield, User, Star } from "lucide-react";

function AdminUsers() {
  const { user } = useUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ credits: "", isAdmin: false });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all"); // all, admin, user
  const [sortBy, setSortBy] = useState("id"); // id, name, email, credits
  const [sortOrder, setSortOrder] = useState("desc"); // asc, desc

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchUsers();
    }
  }, [user, page]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const email = user?.primaryEmailAddress?.emailAddress;
      const res = await axios.get(
        `/api/admin/users?adminEmail=${encodeURIComponent(email)}&page=${page}&limit=20`
      );
      setUsers(res.data.data);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      setError(err?.response?.data?.error || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setEditForm({
      credits: user.credits || 0,
      isAdmin: (user.isAdmin ?? 0) === 1,
    });
  };

  const handleSave = async () => {
    try {
      const email = user?.primaryEmailAddress?.emailAddress;
      await axios.post("/api/admin/users", {
        adminEmail: email,
        userId: editingUser.id,
        updates: editForm,
      });
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      console.error("Failed to update user:", err);
      alert(err?.response?.data?.error || "Failed to update user");
    }
  };

  // Filter and sort users
  const filteredAndSortedUsers = useMemo(() => {
    let filtered = [...users];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.email?.toLowerCase().includes(query) ||
          u.name?.toLowerCase().includes(query) ||
          u.id?.toString().includes(query)
      );
    }

    // Role filter
    if (filterRole === "admin") {
      filtered = filtered.filter((u) => (u.isAdmin ?? 0) === 1);
    } else if (filterRole === "user") {
      filtered = filtered.filter((u) => (u.isAdmin ?? 0) === 0);
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal, bVal;
      switch (sortBy) {
        case "name":
          aVal = (a.name || "").toLowerCase();
          bVal = (b.name || "").toLowerCase();
          break;
        case "email":
          aVal = (a.email || "").toLowerCase();
          bVal = (b.email || "").toLowerCase();
          break;
        case "credits":
          aVal = a.credits ?? 0;
          bVal = b.credits ?? 0;
          break;
        default:
          aVal = a.id;
          bVal = b.id;
      }

      if (sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return filtered;
  }, [users, searchQuery, filterRole, sortBy, sortOrder]);

  const stats = useMemo(() => {
    const total = users.length;
    const admins = users.filter((u) => (u.isAdmin ?? 0) === 1).length;
    const regularUsers = total - admins;
    const totalCredits = users.reduce((sum, u) => sum + (u.credits ?? 0), 0);
    return { total, admins, regularUsers, totalCredits };
  }, [users]);

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-slate-900 mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            Users Management
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Manage users, credits, and admin access
          </p>
        </div>
        <Button onClick={fetchUsers} variant="outline" className="rounded-full">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
            </div>
            <User className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Admins</p>
              <p className="text-2xl font-bold text-green-600">{stats.admins}</p>
            </div>
            <Shield className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="rounded-xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Regular Users</p>
              <p className="text-2xl font-bold text-purple-600">{stats.regularUsers}</p>
            </div>
            <User className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="rounded-xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Credits</p>
              <p className="text-2xl font-bold text-amber-600">{stats.totalCredits}</p>
            </div>
            <Star className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Filters and Search */}
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-lg">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <input
                type="text"
                placeholder="Search by name, email, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="w-full px-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins Only</option>
              <option value="user">Users Only</option>
            </select>
          </div>
          <div>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [by, order] = e.target.value.split("-");
                setSortBy(by);
                setSortOrder(order);
              }}
              className="w-full px-4 py-2 rounded-full border-2 border-slate-200 focus:border-slate-400 focus:outline-none"
            >
              <option value="id-desc">Newest First</option>
              <option value="id-asc">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
              <option value="email-asc">Email A-Z</option>
              <option value="credits-desc">Credits High-Low</option>
              <option value="credits-asc">Credits Low-High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border-2 border-slate-200 bg-white shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Credits
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredAndSortedUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <p className="text-muted-foreground">No users found</p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                      #{u.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        {u.imageUrl && (
                          <img
                            src={u.imageUrl}
                            alt={u.name}
                            className="w-8 h-8 rounded-full"
                          />
                        )}
                        <span className="font-medium">{u.name || "—"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                      {u.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-semibold">{u.credits ?? 0}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {(u.isAdmin ?? 0) === 1 ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md">
                          <Shield className="w-3 h-3 mr-1" />
                          Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          <User className="w-3 h-3 mr-1" />
                          User
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Button
                        onClick={() => handleEdit(u)}
                        variant="outline"
                        size="sm"
                        className="rounded-full"
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-lg">
          <Button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            variant="outline"
            className="rounded-full"
          >
            Previous
          </Button>
          <span className="text-sm font-medium text-muted-foreground">
            Page {page} of {totalPages} • Showing {filteredAndSortedUsers.length} of {users.length} users
          </span>
          <Button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            variant="outline"
            className="rounded-full"
          >
            Next
          </Button>
        </div>
      )}

      {/* Edit Dialog */}
      {editingUser && (
        <AlertDialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-2xl">Edit User: {editingUser.email}</AlertDialogTitle>
              <AlertDialogDescription>
                Update user credits and admin status. Changes will be applied immediately.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-6 py-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Credits</label>
                <input
                  type="number"
                  value={editForm.credits}
                  onChange={(e) =>
                    setEditForm({ ...editForm, credits: parseInt(e.target.value) || 0 })
                  }
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-slate-400 focus:outline-none"
                  min="0"
                />
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200">
                <input
                  type="checkbox"
                  checked={editForm.isAdmin}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isAdmin: e.target.checked })
                  }
                  className="w-5 h-5 rounded border-2 border-slate-300"
                />
                <div>
                  <label className="text-sm font-semibold text-slate-700">Admin Access</label>
                  <p className="text-xs text-muted-foreground">Grant administrator privileges</p>
                </div>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleSave} className="rounded-full bg-gradient-to-r from-blue-600 to-blue-700">
                Save Changes
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

export default AdminUsers;
