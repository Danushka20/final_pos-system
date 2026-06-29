import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PointOfSaleIcon from "@mui/icons-material/PointOfSale";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { useNavigate } from "react-router";
import { buildPosSaleUrl, savePosSelectedCustomer } from "../sales/posCustomerSelection";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLiveQuery } from "../../../hooks/useLiveQuery";
import { invalidatePosQueries } from "../../../utils/invalidatePosQueries";
import { useSnackbar } from "notistack";
import {
  deleteCustomer,
  getCustomers,
  type Customer,
  type CustomerOrderBy,
  type CustomerSort,
} from "../../../api/customersApi";
import { getFriendlyErrorMessage } from "../../../utils/getFriendlyErrorMessage";
import { formatDashboardRs, headerBtnSx, summaryCardSx } from "../shared/dashboardShared";
import PosConfirmDeleteDialog from "../shared/PosConfirmDeleteDialog";
import { useConfirmDelete } from "../shared/useConfirmDelete";

const CUSTOMERS_BASE = "/pos/customers";

const CustomerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  const deleteConfirm = useConfirmDelete();

  const [location, setLocation] = useState("all");
  const [orderBy, setOrderBy] = useState<CustomerOrderBy>("customer_id");
  const [sortBy, setSortBy] = useState<CustomerSort>("asc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [rowMenuAnchor, setRowMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuCustomer, setMenuCustomer] = useState<Customer | null>(null);

  const { data, isLoading, isError, error, isFetching } = useLiveQuery({
    queryKey: ["customers", location, orderBy, sortBy],
    queryFn: () => getCustomers(location, orderBy, sortBy),
  });

  const customers = data?.customers ?? [];
  const summary = data?.summary ?? { total_customers: 0, total_receivables: 0 };
  const locations = data?.locations ?? ["Main Location"];

  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return customers.slice(start, start + rowsPerPage);
  }, [customers, page, rowsPerPage]);

  useEffect(() => {
    setPage(0);
  }, [location, orderBy, sortBy]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(customers.length / rowsPerPage) - 1);
    if (page > maxPage) setPage(maxPage);
  }, [customers.length, page, rowsPerPage]);

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      invalidatePosQueries(queryClient);
      enqueueSnackbar("Customer deleted", { variant: "success" });
      setRowMenuAnchor(null);
      setMenuCustomer(null);
    },
    onError: (err: unknown) => {
      enqueueSnackbar(getFriendlyErrorMessage(err, "Failed to delete customer"), { variant: "error" });
    },
  });

  return (
    <Box sx={{ width: "100%", p: { xs: 2, sm: 3 }, boxSizing: "border-box" }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Customer Dashboard
          {isFetching && !isLoading && (
            <Typography component="span" variant="caption" sx={{ ml: 1, color: "text.secondary" }}>
              (updating…)
            </Typography>
          )}
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          <Button variant="outlined" startIcon={<HelpOutlineIcon />} sx={headerBtnSx} disabled>
            Help
          </Button>
          <Button variant="outlined" startIcon={<AddIcon />} sx={headerBtnSx} onClick={() => navigate(`${CUSTOMERS_BASE}/new`)}>
            Add Customer
          </Button>
          <Button
            variant="contained"
            startIcon={<PointOfSaleIcon />}
            onClick={() => navigate("/pos/sales/new")}
            sx={{ textTransform: "none", fontWeight: 600, bgcolor: "var(--pallet-blue)", "&:hover": { bgcolor: "var(--pallet-main-blue)" } }}
          >
            New Sale
          </Button>
        </Box>
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        Manage customers and receivables. Use <strong>New Sale</strong> to bill a selected customer at the register.
      </Alert>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Box sx={summaryCardSx}>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase" }}>customers</Typography>
          <Typography variant="body2" color="text.secondary">Total count</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5 }}>{isLoading ? "—" : summary.total_customers}</Typography>
        </Box>
        <Box sx={summaryCardSx}>
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase" }}>receivables</Typography>
          <Typography variant="body2" color="text.secondary">Outstanding balance</Typography>
          <Typography variant="h5" sx={{ fontWeight: 700, mt: 0.5, color: "var(--pallet-blue)" }}>
            {isLoading ? "—" : formatDashboardRs(summary.total_receivables)}
          </Typography>
        </Box>
      </Box>

      <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: "#f8fafc" }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <FormControl size="small" fullWidth>
              <InputLabel>Branch</InputLabel>
              <Select label="Branch" value={location} onChange={(e) => setLocation(e.target.value)}>
                <MenuItem value="all">All</MenuItem>
                {locations.map((loc) => (
                  <MenuItem key={loc} value={loc}>{loc}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl size="small" fullWidth>
              <InputLabel>Order By</InputLabel>
              <Select label="Order By" value={orderBy} onChange={(e) => setOrderBy(e.target.value as CustomerOrderBy)}>
                <MenuItem value="customer_id">Customer ID</MenuItem>
                <MenuItem value="customer_name">Name</MenuItem>
                <MenuItem value="contact_no">Contact</MenuItem>
                <MenuItem value="credit_limit">Credit limit</MenuItem>
                <MenuItem value="net_balance">Net balance</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl size="small" fullWidth>
              <InputLabel>Sort</InputLabel>
              <Select label="Sort" value={sortBy} onChange={(e) => setSortBy(e.target.value as CustomerSort)}>
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Paper>

      {isError && (
        <Typography color="error" sx={{ mb: 2 }}>{getFriendlyErrorMessage(error, "Failed to load customers")}</Typography>
      )}

      <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e5e7eb", borderRadius: 1 }}>
        <Table size="small" stickyHeader>
          <TableHead sx={{ bgcolor: "#f3f4f6" }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>Customer ID</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Contact</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>Branch</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Credit Limit</TableCell>
              <TableCell align="right" sx={{ fontWeight: 700 }}>Net Balance</TableCell>
              <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={28} sx={{ color: "var(--pallet-blue)" }} />
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4, color: "text.secondary" }}>
                  No customers for the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{c.customer_id}</TableCell>
                  <TableCell>{c.customer_name}</TableCell>
                  <TableCell>{c.contact_no}</TableCell>
                  <TableCell>{c.location ?? c.inventory_location ?? "—"}</TableCell>
                  <TableCell align="right">{formatDashboardRs(c.credit_limit)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>{formatDashboardRs(c.net_balance)}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={(e) => { setRowMenuAnchor(e.currentTarget); setMenuCustomer(c); }}>
                      <MoreHorizIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        {!isLoading && customers.length > 0 && (
          <TablePagination
            component="div"
            count={customers.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        )}
      </TableContainer>

      <Menu anchorEl={rowMenuAnchor} open={Boolean(rowMenuAnchor)} onClose={() => { setRowMenuAnchor(null); setMenuCustomer(null); }}>
        <MenuItem onClick={() => { if (menuCustomer) { savePosSelectedCustomer(menuCustomer); navigate(buildPosSaleUrl(menuCustomer.id)); } setRowMenuAnchor(null); }}>
          <PointOfSaleIcon fontSize="small" sx={{ mr: 1 }} /> New sale
        </MenuItem>
        <MenuItem onClick={() => { if (menuCustomer) navigate(`${CUSTOMERS_BASE}/${menuCustomer.id}/edit`); setRowMenuAnchor(null); }}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (!menuCustomer) return;
            setRowMenuAnchor(null);
            setMenuCustomer(null);
            deleteConfirm.requestDelete({
              title: "Delete customer",
              message: `Delete "${menuCustomer.customer_name}"? This cannot be undone.`,
              onConfirm: () => deleteMutation.mutate(menuCustomer.id),
            });
          }}
          sx={{ color: "error.main" }}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      <PosConfirmDeleteDialog
        {...deleteConfirm.dialog}
        onCancel={deleteConfirm.close}
        onConfirm={deleteConfirm.confirm}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};

export default CustomerDashboard;
