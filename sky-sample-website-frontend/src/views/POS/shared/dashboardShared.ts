import { startOfDay } from "date-fns";

export const headerBtnSx = {
  textTransform: "none" as const,
  fontWeight: 600,
  borderColor: "#ccc",
  color: "text.primary",
  bgcolor: "#fff",
  "&:hover": { bgcolor: "#f5f5f5", borderColor: "#999" },
};

export const summaryCardSx = {
  flex: 1,
  minWidth: 180,
  p: 2,
  border: "1px solid #e0e0e0",
  borderRadius: 1,
  bgcolor: "#fff",
};

export function defaultDateRange() {
  const today = startOfDay(new Date());
  return { dateFrom: today, dateTo: today };
}

export function formatDashboardRs(amount: number): string {
  return `Rs ${amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export {
  DashboardPage,
  DashboardHero,
  DashboardHeroButton,
  ModernKpiCard,
  KpiGrid,
  ModernSummaryCard,
  SummaryCardsRow,
  ModernStatTile,
  DashboardQuickLinks,
  DashboardSection,
  DashboardFilterPanel,
  ModernTableContainer,
  BalanceChip,
  modernHeaderBtnSx,
  modernPrimaryBtnSx,
} from "./ModernDashboardComponents";
