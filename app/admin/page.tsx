"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminShell } from "@/components/layout";
import { getCases, getDashboardStats } from "@/lib/api/cases";
import { CaseRecord } from "@/lib/types";
import { StatusBadge, UrgencyBadge } from "@/components/case-ui";
// const trend = [
//     { name: "Mon", cases: 8 },
//     { name: "Tue", cases: 12 },
//     { name: "Wed", cases: 9 },
//     { name: "Thu", cases: 15 },
//     { name: "Fri", cases: 11 },
//     { name: "Sat", cases: 7 },
//     { name: "Sun", cases: 10 },
//   ],
//   cat = [
//     { name: "Service", value: 3 },
//     { name: "Corruption", value: 2 },
//     { name: "Identity", value: 1 },
//     { name: "Other", value: 2 },
//   ],
//   status = [
//     { name: "Review", value: 3 },
//     { name: "Active", value: 2 },
//     { name: "Resolved", value: 2 },
//     { name: "Closed", value: 1 },
//   ],
const colors = ["#087E8B", "#D08A16", "#1D70A2", "#94A3B8"];
export default function Admin() {
  const [items, setItems] = useState<CaseRecord[]>([]),
    [stats, setStats] = useState({ total: 0, review: 0, high: 0, resolved: 0 }),
    [filter, setFilter] = useState("");
  useEffect(() => {
    getCases().then(setItems);
    getDashboardStats().then(setStats);
  }, []);
  const filtered = useMemo(
    () =>
      items.filter(
        (x) =>
          !filter ||
          x.category === filter ||
          x.urgency === filter ||
          x.status === filter ||
          x.department === filter,
      ),
    [items, filter],
  );
  // Cases grouped by category
const cat = useMemo(() => {
  const counts: Record<string, number> = {};

  items.forEach((item) => {
    counts[item.category] = (counts[item.category] || 0) + 1;
  });

  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
  }));
}, [items]);
// Cases over the last 7 days
const trend = useMemo(() => {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dayCases = items.filter((item) => {
      const createdDate = new Date(item.createdAt);

      return (
        createdDate.getDate() === date.getDate() &&
        createdDate.getMonth() === date.getMonth() &&
        createdDate.getFullYear() === date.getFullYear()
      );
    });

    days.push({
      name: date.toLocaleDateString("en-US", { weekday: "short" }),
      cases: dayCases.length,
    });
  }

  return days;
}, [items]);

// Cases grouped by status
const status = useMemo(() => {
  const counts: Record<string, number> = {};

  items.forEach((item) => {
    counts[item.status] = (counts[item.status] || 0) + 1;
  });

  return Object.entries(counts).map(([name, value]) => ({
    name,
    value,
  }));
}, [items]);
  return (
    <AdminShell>
      <div className="p-5 md:p-8">
        <p className="eyebrow">Moderator dashboard</p>
        <h1 className="mt-1 text-3xl font-bold">Case oversight</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ["Total cases", stats.total, "All reports"],
            ["Needs review", stats.review, "Sensitive cases"],
            ["High urgency", stats.high, "High or critical"],
            ["Resolved", stats.resolved, "Closed with action"],
          ].map(([t, v, d]) => (
            <div className="card" key={String(t)}>
              <p className="text-sm text-slate-500">{t}</p>
              <p className="mt-2 text-3xl font-bold">{v}</p>
              <p className="mt-1 text-xs text-slate-500">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-5 xl:grid-cols-2">
          <section className="card h-72">
            <h2 className="font-bold">Cases over time</h2>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={trend}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="cases"
                  stroke="#087E8B"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </section>
          <section className="card h-72">
            <h2 className="font-bold">Cases by category</h2>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={cat}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#1D70A2" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
          <section className="card h-72 xl:col-span-2">
            <h2 className="font-bold">Case status</h2>
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={status}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={90}
                  label
                >
                  {status.map((_, i) => (
                    <Cell key={i} fill={colors[i]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </section>
        </div>
        <section className="card mt-5 overflow-x-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold">Recent cases</h2>
            <select
              className="field w-auto py-2"
              aria-label="Filter cases"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">All filters</option>
              {[
                ...new Set(
                  items.flatMap((x) => [
                    x.category,
                    x.urgency,
                    x.status,
                    x.department,
                  ]),
                ),
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="border-b text-xs uppercase text-slate-500">
              <tr>
                {[
                  "Case ID",
                  "Category",
                  "Location",
                  "Urgency",
                  "Status",
                  "Department",
                  "Submitted",
                  "Action",
                ].map((x) => (
                  <th className="p-3" key={x}>
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((x) => (
                <tr className="border-b" key={x.case_id}>
                  <td className="p-3 font-bold">{x.case_id}</td>
                  <td className="p-3">{x.category}</td>
                  <td className="p-3">{x.location}</td>
                  <td className="p-3">
                    <UrgencyBadge urgency={x.urgency} />
                  </td>
                  <td className="p-3">
                    <StatusBadge status={x.status} />
                  </td>
                  <td className="p-3">{x.department}</td>
                  <td className="p-3">
                    {new Date(x.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/admin/cases/${x.case_id}`}
                      className="font-bold text-teal"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </AdminShell>
  );
}
