import React, { useMemo } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import PaymentIcon from "@mui/icons-material/Payment";
import InventoryIcon from "@mui/icons-material/Inventory";
import PeopleIcon from "@mui/icons-material/People";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import { Link } from "react-router";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getPosDashboard, type PosRecentTransaction } from "../../api/posDashboardApi";
import { useLiveQuery } from "../../hooks/useLiveQuery";
import { LIVE_REFETCH_MS } from "../../constants/liveQuery";

function formatRs(amount: number): string {
  return `Rs ${amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const TYPE_LABELS: Record<PosRecentTransaction["type"], string> = {
  sale: "Sale",
  return: "Return",
  purchase: "Purchase",
  payment: "Payment",
  expense: "Expense",
};

const TYPE_COLORS: Record<PosRecentTransaction["type"], string> = {
  sale: "#2563eb",
  return: "#d97706",
  purchase: "#7c3aed",
  payment: "#059669",
  expense: "#dc2626",
};

const DEFAULT_TX_COLOR = "#64748b";

function getTxType(tx: PosRecentTransaction): PosRecentTransaction["type"] {
  const known: PosRecentTransaction["type"][] = [
    "sale",
    "return",
    "purchase",
    "payment",
    "expense",
  ];
  if (tx.type && known.includes(tx.type)) {
    return tx.type;
  }
  return "sale";
}

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent: string;
  to?: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, subtitle, icon, accent, to }) => {
  const content = (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        height: "100%",
        borderRadius: 3,
        border: "1px solid",
        borderColor: alpha(accent, 0.2),
        background: `linear-gradient(135deg, ${alpha(accent, 0.08)} 0%, #fff 60%)`,
        transition: "transform 0.2s, box-shadow 0.2s",
        ...(to && {
          cursor: "pointer",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: `0 12px 28px ${alpha(accent, 0.15)}`,
          },
        }),
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mb: 0.5 }}>
            {title}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 800, color: accent, lineHeight: 1.2 }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.75, display: "block" }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: alpha(accent, 0.12),
            color: accent,
          }}
        >
          {icon}
        </Box>
      </Box>
    </Paper>
  );

  if (to) {
    return (
      <Box component={Link} to={to} sx={{ textDecoration: "none", color: "inherit", display: "block" }}>
        {content}
      </Box>
    );
  }

  return content;
};

const Dashboard: React.FC = () => {
  const { data, isLoading, isFetching, dataUpdatedAt } = useLiveQuery({
    queryKey: ["pos-dashboard"],
    queryFn: getPosDashboard,
  });

  const m = data?.metrics;
  const chartData = data?.sales_chart ?? [];
  const recent = data?.recent_transactions ?? [];

  const lastUpdated = useMemo(() => {
    if (dataUpdatedAt) {
      return new Date(dataUpdatedAt).toLocaleTimeString();
    }
    return data?.generated_at?.slice(11, 19) ?? "—";
  }, [dataUpdatedAt, data?.generated_at]);

  if (isLoading && !data) {
    return (
      <Box sx={{ p: 4, display: "flex", justifyContent: "center", minHeight: 320 }}>
        <CircularProgress sx={{ color: "var(--pallet-blue)" }} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1400, mx: "auto" }}>
      <Paper
        elevation={0}
        sx={{
          mb: 3,
          p: { xs: 2.5, sm: 3 },
          borderRadius: 4,
          background: "linear-gradient(135deg, #1e3a5f 0%, #2563eb 50%, #3b82f6 100%)",
          color: "#fff",
        }}
      >
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
              POS Dashboard
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Live overview of sales, purchases, payments, and inventory
            </Typography>
          </Box>
          <Chip
            icon={
              <FiberManualRecordIcon
                sx={{
                  fontSize: 10,
                  color: isFetching ? "#fbbf24" : "#4ade80",
                  animation: isFetching ? "pulse 1.2s infinite" : "none",
                  "@keyframes pulse": { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.4 } },
                }}
              />
            }
            label={`Live · updated ${lastUpdated}`}
            size="small"
            sx={{
              bgcolor: alpha("#fff", 0.15),
              color: "#fff",
              fontWeight: 600,
              "& .MuiChip-icon": { color: "inherit" },
            }}
          />
          <Button
            component={Link}
            to="/pos/sales/new"
            variant="contained"
            sx={{
              bgcolor: "#fff",
              color: "#1e3a5f",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: alpha("#fff", 0.9) },
            }}
          >
            New sale
          </Button>
        </Box>
      </Paper>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            md: "repeat(3, 1fr)",
            xl: "repeat(5, 1fr)",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        <Box>
          <KpiCard
            title="Today's sales"
            value={formatRs(m?.today_sales_amount ?? 0)}
            subtitle={`${m?.today_sales_count ?? 0} orders`}
            icon={<ShoppingCartIcon />}
            accent="#2563eb"
            to="/pos/sales"
          />
        </Box>
        <Box>
          <KpiCard
            title="Month sales"
            value={formatRs(m?.month_sales_amount ?? 0)}
            subtitle="This month"
            icon={<TrendingUpIcon />}
            accent="#0d9488"
            to="/pos/sales"
          />
        </Box>
        <Box>
          <KpiCard
            title="Today's purchases"
            value={formatRs(m?.today_purchases_amount ?? 0)}
            subtitle={`${m?.today_purchases_count ?? 0} invoices`}
            icon={<ShoppingBagIcon />}
            accent="#7c3aed"
            to="/pos/purchasing"
          />
        </Box>
        <Box>
          <KpiCard
            title="Today's payments"
            value={formatRs(m?.today_payments_amount ?? 0)}
            subtitle={`Expenses ${formatRs(m?.today_expenses_amount ?? 0)}`}
            icon={<PaymentIcon />}
            accent="#059669"
            to="/pos/payments"
          />
        </Box>
        <Box>
          <KpiCard
            title="Customers"
            value={String(m?.customers_count ?? 0)}
            subtitle={`${m?.active_items ?? 0} active items`}
            icon={<PeopleIcon />}
            accent="#0284c7"
            to="/pos/customers"
          />
        </Box>
      </Box>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={4} md={2}>
          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              Hold orders
            </Typography>
            <Typography variant="h6" fontWeight={700}>
              {m?.hold_orders_count ?? 0}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              Low stock
            </Typography>
            <Typography variant="h6" fontWeight={700} color="warning.main">
              {m?.low_stock_count ?? 0}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={6} sm={4} md={2}>
          <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              Shipments today
            </Typography>
            <Typography variant="h6" fontWeight={700}>
              {m?.shipments_today ?? 0}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={8} md={6}>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {[
              { label: "Sales", to: "/pos/sales" },
              { label: "Purchases", to: "/pos/purchasing" },
              { label: "Payments", to: "/pos/payments" },
              { label: "Expenses", to: "/pos/expenses" },
              { label: "Inventory", to: "/pos/inventory" },
              { label: "Shipping", to: "/pos/shipping" },
            ].map((link) => (
              <Button
                key={link.to}
                component={Link}
                to={link.to}
                size="small"
                variant="outlined"
                sx={{ textTransform: "none", borderRadius: 2 }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={7}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e5e7eb" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
              Sales — last 7 days
            </Typography>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${v}`} />
                <Tooltip
                  formatter={(value: number) => [formatRs(value), "Sales"]}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.date
                      ? new Date(payload[0].payload.date).toLocaleDateString()
                      : ""
                  }
                />
                <Area
                  type="monotone"
                  dataKey="sales_amount"
                  stroke="#2563eb"
                  strokeWidth={2}
                  fill="url(#salesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
              Auto-refreshes every {LIVE_REFETCH_MS / 1000}s
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: "1px solid #e5e7eb", height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <ReceiptLongIcon color="primary" />
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Recent transactions
              </Typography>
            </Box>
            <TableContainer sx={{ maxHeight: 320 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#fafafa" }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#fafafa" }}>Ref</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600, bgcolor: "#fafafa" }}>
                      Amount
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recent.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                        No transactions yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    recent.map((tx, idx) => {
                      const txType = getTxType(tx);
                      const color = TYPE_COLORS[txType] ?? DEFAULT_TX_COLOR;
                      return (
                      <TableRow key={`${txType}-${tx.id}-${idx}`} hover>
                        <TableCell>
                          <Chip
                            label={TYPE_LABELS[txType] ?? txType}
                            size="small"
                            sx={{
                              bgcolor: alpha(color, 0.12),
                              color,
                              fontWeight: 600,
                              fontSize: "0.7rem",
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 140 }}>
                            {tx.reference || "—"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {tx.party || tx.date}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={600}>
                            {formatRs(tx.amount)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 2, display: "flex", alignItems: "center", gap: 1, opacity: 0.7 }}>
        <InventoryIcon fontSize="small" />
        <LocalShippingIcon fontSize="small" />
        <Typography variant="caption">
          Data from your company&apos;s live POS records · no manual refresh needed
        </Typography>
      </Box>
    </Box>
  );
};

export default Dashboard;
