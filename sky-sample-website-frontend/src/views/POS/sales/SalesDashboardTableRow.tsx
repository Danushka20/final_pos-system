import React, { useState } from "react";
import {
  Box,
  Chip,
  Collapse,
  IconButton,
  TableCell,
  TableRow,
  Typography,
  Table,
  TableBody,
  TableHead,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import type { Sale, SaleLineItem } from "../../../api/salesApi";
import { orderStatusLabel, transactionTypeLabel } from "./saleConstants";

function formatRs(amount: number): string {
  return amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function lineMetrics(line: SaleLineItem) {
  const qty = line.qty;
  const unitPrice = line.unit_price;
  const lineTotal = line.line_total;
  const gross = qty * unitPrice;
  const discount = Math.max(0, gross - lineTotal);
  const netPrice = qty > 0 ? lineTotal / qty : unitPrice;
  return { discount, netPrice, lineTotal };
}

interface SalesDashboardTableRowProps {
  sale: Sale;
  onOpenMenu: (event: React.MouseEvent<HTMLElement>, sale: Sale) => void;
}

const SalesDashboardTableRow: React.FC<SalesDashboardTableRowProps> = ({ sale, onOpenMenu }) => {
  const [open, setOpen] = useState(false);
  const isReturn = sale.transaction_type === "1002";
  const isHold = sale.order_status === "hold";
  const items = sale.items ?? [];

  const statusChip = () => {
    if (isHold) {
      return <Chip label={orderStatusLabel(sale.order_status)} size="small" color="warning" sx={{ fontWeight: 700 }} />;
    }
    if (sale.order_status === "quotation") {
      return <Chip label={orderStatusLabel(sale.order_status)} size="small" color="info" sx={{ fontWeight: 700 }} />;
    }
    return <Chip label={orderStatusLabel(sale.order_status)} size="small" variant="outlined" sx={{ fontWeight: 600 }} />;
  };

  return (
    <>
      <TableRow
        hover
        sx={{
          "& > *": { borderBottom: open ? "unset" : undefined },
          bgcolor: isHold ? "#fff8e1" : undefined,
        }}
      >
        <TableCell width={48}>
          <IconButton size="small" onClick={() => setOpen(!open)} aria-label="toggle details">
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{sale.sale_datetime ?? sale.sale_date}</TableCell>
        <TableCell sx={{ fontWeight: 600 }}>{sale.sales_id}</TableCell>
        <TableCell>{sale.customer_name ?? "Walk-in"}</TableCell>
        <TableCell>{sale.location}</TableCell>
        <TableCell>{statusChip()}</TableCell>
        <TableCell>{transactionTypeLabel(sale.transaction_type)}</TableCell>
        <TableCell>{sale.sales_type}</TableCell>
        <TableCell align="right">{formatRs(sale.sub_total)}</TableCell>
        <TableCell align="right">{formatRs(sale.discount)}</TableCell>
        <TableCell align="right" sx={{ fontWeight: 700, color: isReturn ? "error.main" : "inherit" }}>
          {formatRs(sale.net_amount)}
        </TableCell>
        <TableCell align="center">
          <IconButton size="small" onClick={(e) => onOpenMenu(e, sale)}>
            <MoreHorizIcon />
          </IconButton>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={12} sx={{ py: 0, bgcolor: "#fafafa" }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ py: 2, px: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: "text.secondary" }}>
                Details
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Item No</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Qty
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Price (Rs)
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Dis (Rs)
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Net Price (Rs)
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      Amount (Rs)
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ color: "text.secondary" }}>
                        No line items
                      </TableCell>
                    </TableRow>
                  ) : (
                    items.map((line, idx) => {
                      const m = lineMetrics(line);
                      return (
                        <TableRow key={line.id ?? `${sale.id}-${idx}`}>
                          <TableCell>{line.item_number ?? "—"}</TableCell>
                          <TableCell>{line.description}</TableCell>
                          <TableCell align="right">{formatRs(line.qty)}</TableCell>
                          <TableCell align="right">{formatRs(line.unit_price)}</TableCell>
                          <TableCell align="right">{formatRs(m.discount)}</TableCell>
                          <TableCell align="right">{formatRs(m.netPrice)}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>
                            {formatRs(m.lineTotal)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export default SalesDashboardTableRow;
