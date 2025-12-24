"use client";

import React, { useContext, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { RefreshCw, TrendingUp, Users, Palette, Star, Shield } from "lucide-react";

function AdminDashboard() {
  const { user } = useUser();
  const { userDetail } = useContext(UserDetailContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.primaryEmailAddress?.emailAddress) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setRefreshing(true);
      setError("");
      const email = user?.primaryEmailAddress?.emailAddress;
      const res = await axios.get(
        `/api/admin/stats?adminEmail=${encodeURIComponent(email)}`
      );
      setStats(res.data.data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
      setError(err?.response?.data?.error || "Failed to load statistics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-slate-200 border-t-slate-900 mx-auto"></div>
          <p className="text-sm text-muted-foreground">Loading dashboard statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border-2 border-red-200 bg-gradient-to-br from-red-50 to-red-100 p-8 text-center shadow-lg">
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <span className="text-2xl">⚠️</span>
          </div>
          <h3 className="text-lg font-semibold text-red-900">Error Loading Statistics</h3>
          <p className="text-red-700">{error}</p>
          <Button 
            onClick={fetchStats} 
            className="mt-4 rounded-full bg-red-600 hover:bg-red-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const totalRedesigns = stats?.redesigns?.total || 0;
  const last7Days = stats?.redesigns?.last7Days || 0;
  const growthRate = totalRedesigns > 0 ? ((last7Days / totalRedesigns) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Comprehensive overview of your application
          </p>
        </div>
        <Button 
          onClick={fetchStats} 
          variant="outline" 
          className="rounded-full"
          disabled={refreshing}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Users"
          value={stats?.users?.total || 0}
          subtitle={`${stats?.users?.admins || 0} admins`}
          icon={<Users className="w-6 h-6" />}
          gradient="from-blue-500 to-blue-600"
          trend={null}
        />
        <StatCard
          title="Total Redesigns"
          value={totalRedesigns}
          subtitle={`${last7Days} in last 7 days`}
          icon={<Palette className="w-6 h-6" />}
          gradient="from-purple-500 to-purple-600"
          trend={growthRate > 0 ? `+${growthRate}%` : null}
        />
        <StatCard
          title="Total Credits"
          value={stats?.credits?.total || 0}
          subtitle="Across all users"
          icon={<Star className="w-6 h-6" />}
          gradient="from-amber-500 to-amber-600"
          trend={null}
        />
        <StatCard
          title="Admin Users"
          value={stats?.users?.admins || 0}
          subtitle="Administrators"
          icon={<Shield className="w-6 h-6" />}
          gradient="from-green-500 to-green-600"
          trend={null}
        />
      </div>

      {/* Breakdowns */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-600" />
              Redesigns by Room Type
            </h2>
            <span className="text-sm text-muted-foreground">
              {stats?.breakdown?.byRoomType?.length || 0} types
            </span>
          </div>
          <div className="space-y-3">
            {stats?.breakdown?.byRoomType?.length > 0 ? (
              stats.breakdown.byRoomType.map((item, idx) => {
                const maxCount = Math.max(...stats.breakdown.byRoomType.map(r => r.count));
                const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">{item.roomType}</span>
                      <span className="text-sm font-bold text-purple-600">{item.count}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No room type data available</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Redesigns by Design Type
            </h2>
            <span className="text-sm text-muted-foreground">
              {stats?.breakdown?.byDesignType?.length || 0} styles
            </span>
          </div>
          <div className="space-y-3">
            {stats?.breakdown?.byDesignType?.length > 0 ? (
              stats.breakdown.byDesignType.map((item, idx) => {
                const maxCount = Math.max(...stats.breakdown.byDesignType.map(d => d.count));
                const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                return (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">{item.designType}</span>
                      <span className="text-sm font-bold text-blue-600">{item.count}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">No design type data available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-white p-6 shadow-lg">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Button
            asChild
            className="rounded-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-md"
          >
            <a href="/admin/users">Manage Users</a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-2"
          >
            <a href="/admin/redesigns">View Redesigns</a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="rounded-full border-2"
          >
            <a href="/dashboard">User Dashboard</a>
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon, gradient, trend }) {
  return (
    <div className="group relative rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full -mr-16 -mt-16`} />
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{title}</h3>
          <div className={`p-2 rounded-lg bg-gradient-to-br ${gradient} text-white shadow-md`}>
            {icon}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <p className="text-4xl font-bold text-slate-900">{value.toLocaleString()}</p>
          {trend && (
            <span className="text-sm font-semibold text-green-600 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
