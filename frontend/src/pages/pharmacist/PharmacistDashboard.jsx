
import {
  Package,
  ShoppingCart,
  Pill,
  AlertTriangle,
  TrendingUp,
  Clock,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../../components/layout/DashboardLayout";
import PageContainer from "../../components/layout/PageContainer";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import Table from "../../components/ui/Table";

const recentOrders = [
  { id: "ORD-4001", patient: "Priya Sharma", items: 2, amount: 140, status: "DELIVERED" },
  { id: "ORD-4002", patient: "Rahul Kumar", items: 3, amount: 325, status: "PROCESSING" },
  { id: "ORD-4003", patient: "Sneha Patil", items: 1, amount: 95, status: "PENDING" },
  { id: "ORD-4004", patient: "Arjun Rao", items: 2, amount: 210, status: "PROCESSING" },
];

const statusVariant = {
  DELIVERED: "success",
  PROCESSING: "info",
  PENDING: "warning",
};

function PharmacistDashboard() {
  const navigate = useNavigate();

  const columns = [
    { key: "id", header: "Order ID" },
    { key: "patient", header: "Patient" },
    { key: "items", header: "Items" },
    {
      key: "amount",
      header: "Amount",
      render: (row) => <span className="font-semibold">₹{row.amount}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
      ),
    },
  ];

  const quickLinks = [
    { title: "Manage Inventory", description: "View and update medicine stock", icon: Package, path: "/pharmacist/inventory" },
    { title: "Process Orders", description: "Review patient medicine orders", icon: ShoppingCart, path: "/pharmacist/orders" },
    { title: "Verify Prescriptions", description: "Review prescription requests", icon: Pill, path: "/pharmacist/prescriptions" },
    { title: "Stock Alerts", description: "Check low-stock and expired items", icon: AlertTriangle, path: "/pharmacist/stock-alerts" },
  ];

  return (
    <DashboardLayout
      user={{ name: "Pharmacy Staff", role: "PHARMACIST" }}
      role="PHARMACIST"
      title="Pharmacy Dashboard"
      subtitle="Pharmacy operations overview"
    >
      <PageContainer>
        <PageHeader
          title="Pharmacy Dashboard"
          description="Monitor medicine inventory, orders and dispensing activity."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Total Medicines" value="248" subtitle="Active inventory items" icon={Package} iconColor="text-primary-600" iconBackground="bg-primary-50" />
          <StatCard title="Pending Orders" value="12" subtitle="Awaiting processing" icon={ShoppingCart} iconColor="text-amber-600" iconBackground="bg-amber-50" />
          <StatCard title="Prescriptions" value="8" subtitle="Awaiting verification" icon={Pill} iconColor="text-purple-600" iconBackground="bg-purple-50" />
          <StatCard title="Low Stock Alerts" value="6" subtitle="Medicines need attention" icon={AlertTriangle} iconColor="text-red-600" iconBackground="bg-red-50" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <Card
              title="Recent Orders"
              description="Latest pharmacy orders"
              action={
                <Button size="sm" variant="outline" onClick={() => navigate("/pharmacist/orders")}>
                  View All
                </Button>
              }
            >
              <Table columns={columns} data={recentOrders} getRowKey={(row) => row.id} />
            </Card>
          </div>

          <Card title="Quick Actions" description="Common pharmacy tasks">
            <div className="space-y-3">
              {quickLinks.map((item) => (
                <button
                  key={item.title}
                  onClick={() => navigate(item.path)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border p-3 text-left transition hover:bg-surface"
                >
                  <div className="rounded-lg bg-primary-50 p-2 text-primary-600">
                    <item.icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-heading">{item.title}</p>
                    <p className="text-xs text-muted">{item.description}</p>
                  </div>
                  <ArrowRight size={16} className="text-muted" />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card title="Inventory Health">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <TrendingUp size={25} />
              </div>
              <div>
                <p className="font-semibold text-heading">Inventory overview</p>
                <p className="text-sm text-muted">Most medicines are currently in stock.</p>
                <p className="mt-1 text-xs text-green-700">Demo inventory status</p>
              </div>
            </div>
          </Card>

          <Card title="Pending Work">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock size={25} />
              </div>
              <div>
                <p className="font-semibold text-heading">Tasks awaiting attention</p>
                <p className="text-sm text-muted">12 orders and 8 prescriptions.</p>
                <p className="mt-1 text-xs text-muted">Review them from the relevant pages.</p>
              </div>
            </div>
          </Card>
        </div>
      </PageContainer>
    </DashboardLayout>
  );
}

export default PharmacistDashboard;
