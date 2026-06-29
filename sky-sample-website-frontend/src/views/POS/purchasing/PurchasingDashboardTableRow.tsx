import React, { useState } from "react";
import {
  Box,
  Collapse,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import type { Purchase } from "../../../api/purchasesApi";
import { formatDashboardRs } from "../shared/dashboardShared";
import { WALK_IN_SUPPLIER_LABEL } from "./purchaseConstants";

interface PurchaseDetailLine {
  item_number?: string | null;
  description?: string;
  qty: number;
  unit_price: number;
  discount?: number;
  net_price?: number;
  amount: number;
}

interface PurchasingDashboardTableRowProps {
  purchase: Purchase & { purchase_datetime?: string; details?: PurchaseDetailLine[] };
  onOpenMenu: (event: React.MouseEvent<HTMLElement>, purchase: Purchase) => void;
}

const PurchasingDashboardTableRow: React.FC<PurchasingDashboardTableRowProps> = ({
  purchase,
  onOpenMenu,
}) => {
  const [open, setOpen] = useState(false);
  const details = purchase.details ?? [];

  return (
    <>
      <TableRow hover sx={{ "& > *": { borderBottom: open ? "unset" : undefined } }}>
        <TableCell width={48}>
          <IconButton size="small" onClick={() => setOpen(!open)} aria-label="toggle details">
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{purchase.purchase_datetime ?? purchase.purchase_date}</TableCell>
        <TableCell sx={{ fontWeight: 600 }}>{purchase.invoice_id}</TableCell>
        <TableCell>{purchase.supplier_name || WALK_IN_SUPPLIER_LABEL}</TableCell>
        <TableCell>{purchase.purchase_type}</TableCell>
        <TableCell>{purchase.location}</TableCell>
        <TableCell align="right">{formatDashboardRs(purchase.discount)}</TableCell>
        <TableCell align="right" sx={{ fontWeight: 700, color: "error.main" }}>
          {formatDashboardRs(purchase.amount)}
        </TableCell>
        <TableCell>{purchase.payment_method ?? "Cash"}</TableCell>
        <TableCell align="center">
          <IconButton size="small" onClick={(e) => onOpenMenu(e, purchase)}>
            <MoreHorizIcon />
          </IconButton>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={10} sx={{ py: 0, bgcolor: "#fafafa" }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ py: 2, px: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700, color: "text.secondary" }}>
                Line items
                {purchase.notes ? ` · ${purchase.notes}` : ""}
              </Typography>
              {details.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No line items.
                </Typography>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Item No</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Qty</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Price (Rs)</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Amount (Rs)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {details.map((line, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{line.item_number ?? "—"}</TableCell>
                        <TableCell>{line.description ?? "—"}</TableCell>
                        <TableCell align="right">{line.qty.toFixed(2)}</TableCell>
                        <TableCell align="right">{formatDashboardRs(line.unit_price)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {formatDashboardRs(line.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export default PurchasingDashboardTableRow;
