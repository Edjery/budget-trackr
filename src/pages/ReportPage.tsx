import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoneyOffIcon from "@mui/icons-material/MoneyOff";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    Grid,
    IconButton,
    InputLabel,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Select,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    Tabs,
    Typography,
    useTheme,
} from "@mui/material";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { getLocaleByLanguage } from "../constants/languages";
import TransactionFormDialog from "../components/TransactionFormDialog";
import { useSettings } from "../hooks/useSettings";
import { useTransactionCalculations } from "../hooks/useTransactionCalculations";
import { useTransactionEdit } from "../hooks/useTransactionEdit";
import { useTransactions } from "../hooks/useTransactions";
import type { Transaction } from "../types";
import { formatCurrency } from "../utils/currencyUtils";

type SortDirection = "asc" | "desc";
type AllItemsSortKey = "index" | "date" | "name" | "type" | "amount" | "status";
type UniqueItemsSortKey = "index" | "name" | "count" | "totalAmount";

interface TableSort<T extends string> {
    key: T;
    direction: SortDirection;
}

interface UniqueItemSummary {
    name: string;
    count: number;
    totalAmount: number;
}

interface ReportStatCardProps {
    title: string;
    value: string;
    icon: ReactNode;
}

const ReportStatCard = ({ title, value, icon }: ReportStatCardProps) => {
    return (
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <Card variant="outlined" sx={{ height: "100%" }}>
                <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box sx={{ "& svg": { fontSize: 36 } }}>{icon}</Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            {title}
                        </Typography>
                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                            {value}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        </Grid>
    );
};

interface TransactionDistributionChartProps {
    earningsCount: number;
    expensesCount: number;
    totalItemsCount: number;
}

const TransactionDistributionChart = ({
    earningsCount,
    expensesCount,
    totalItemsCount,
}: TransactionDistributionChartProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const totalCount = earningsCount + expensesCount;
    const earningsLength = totalCount > 0 ? (earningsCount / totalCount) * circumference : 0;
    const expensesLength = totalCount > 0 ? (expensesCount / totalCount) * circumference : 0;

    const legendItems = [
        {
            label: t("transaction.earnings"),
            count: earningsCount,
            color: theme.palette.success.main,
        },
        {
            label: t("transaction.spendings"),
            count: expensesCount,
            color: theme.palette.error.main,
        },
        {
            label: t("report.chart.totalItems"),
            count: totalItemsCount,
            color: theme.palette.text.secondary,
        },
    ];

    return (
        <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    {t("report.chart.title")}
                </Typography>
                <Grid container spacing={3} alignItems="center">
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Box
                            sx={{
                                position: "relative",
                                width: { xs: 220, sm: 260 },
                                height: { xs: 220, sm: 260 },
                                mx: "auto",
                            }}
                        >
                            <Box component="svg" viewBox="0 0 200 200" sx={{ width: "100%", height: "100%" }}>
                                <circle
                                    cx="100"
                                    cy="100"
                                    r={radius}
                                    fill="none"
                                    stroke={theme.palette.divider}
                                    strokeWidth="24"
                                />
                                {totalCount > 0 && (
                                    <>
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r={radius}
                                            fill="none"
                                            stroke={theme.palette.success.main}
                                            strokeWidth="24"
                                            strokeDasharray={`${earningsLength} ${circumference}`}
                                            transform="rotate(-90 100 100)"
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r={radius}
                                            fill="none"
                                            stroke={theme.palette.error.main}
                                            strokeWidth="24"
                                            strokeDasharray={`${expensesLength} ${circumference}`}
                                            strokeDashoffset={-earningsLength}
                                            transform="rotate(-90 100 100)"
                                        />
                                    </>
                                )}
                            </Box>
                            <Box
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                                    {totalItemsCount}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {t("report.chart.totalItems")}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            {legendItems.map((item) => (
                                <Box key={item.label} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: "50%",
                                            bgcolor: item.color,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <Typography variant="body2">{item.label}</Typography>
                                    <Typography variant="body2" sx={{ ml: "auto", fontWeight: 700 }}>
                                        {item.count}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

interface ItemsPieChartProps {
    title: string;
    slices: { label: string; value: number }[];
    centerDisplay: string;
    centerLabel: string;
    formatValue: (value: number) => string;
}

const ItemsPieChart = ({ title, slices, centerDisplay, centerLabel, formatValue }: ItemsPieChartProps) => {
    const theme = useTheme();
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const colors = [
        theme.palette.primary.main,
        theme.palette.success.main,
        theme.palette.warning.main,
        theme.palette.error.main,
        theme.palette.info.main,
        theme.palette.text.secondary,
    ];
    const totalValue = slices.reduce((sum, slice) => sum + slice.value, 0);
    let cumulativeLength = 0;
    const segments = slices.map((slice, index) => {
        const length = totalValue > 0 ? (slice.value / totalValue) * circumference : 0;
        const offset = -cumulativeLength;
        cumulativeLength += length;
        return {
            ...slice,
            color: colors[index % colors.length] ?? theme.palette.text.secondary,
            length,
            offset,
        };
    });

    return (
        <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    {title}
                </Typography>
                <Grid container spacing={3} alignItems="center">
                    <Grid size={{ xs: 12, md: 5 }}>
                        <Box
                            sx={{
                                position: "relative",
                                width: { xs: 220, sm: 260 },
                                height: { xs: 220, sm: 260 },
                                mx: "auto",
                            }}
                        >
                            <Box component="svg" viewBox="0 0 200 200" sx={{ width: "100%", height: "100%" }}>
                                <circle
                                    cx="100"
                                    cy="100"
                                    r={radius}
                                    fill="none"
                                    stroke={theme.palette.divider}
                                    strokeWidth="24"
                                />
                                {totalValue > 0 &&
                                    segments.map((segment, index) => (
                                        <circle
                                            key={`${segment.label}-${index}`}
                                            cx="100"
                                            cy="100"
                                            r={radius}
                                            fill="none"
                                            stroke={segment.color}
                                            strokeWidth="24"
                                            strokeDasharray={`${segment.length} ${circumference}`}
                                            strokeDashoffset={segment.offset}
                                            transform="rotate(-90 100 100)"
                                        />
                                    ))}
                            </Box>
                            <Box
                                sx={{
                                    position: "absolute",
                                    inset: 0,
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                <Typography variant="h3" sx={{ fontWeight: 700 }}>
                                    {centerDisplay}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {centerLabel}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                    <Grid size={{ xs: 12, md: 7 }}>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            {segments.map((segment, index) => (
                                <Box key={`${segment.label}-${index}`} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: "50%",
                                            bgcolor: segment.color,
                                            flexShrink: 0,
                                        }}
                                    />
                                    <Typography variant="body2" noWrap sx={{ flex: 1 }}>
                                        {segment.label}
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 700, flexShrink: 0 }}>
                                        {formatValue(segment.value)}
                                    </Typography>
                                </Box>
                            ))}
                        </Box>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

interface OverTimePoint {
    label: string;
    earnings: number;
    expenses: number;
}

interface EarningsExpensesOverTimeChartProps {
    points: OverTimePoint[];
    formatValue: (value: number) => string;
}

const EarningsExpensesOverTimeChart = ({ points, formatValue }: EarningsExpensesOverTimeChartProps) => {
    const { t } = useTranslation();
    const theme = useTheme();
    const width = 800;
    const height = 280;
    const padding = { top: 20, right: 24, bottom: 44, left: 72 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    if (points.length === 0) {
        return (
            <Card variant="outlined" sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        {t("report.chart.overTime")}
                    </Typography>
                    <Typography color="text.secondary">{t("report.empty")}</Typography>
                </CardContent>
            </Card>
        );
    }

    const maxValue = Math.max(1, ...points.flatMap((point) => [point.earnings, point.expenses]));
    const magnitude = 10 ** Math.floor(Math.log10(maxValue));
    const normalizedMax = maxValue / magnitude;
    const niceMax = (normalizedMax <= 1 ? 1 : normalizedMax <= 2 ? 2 : normalizedMax <= 5 ? 5 : 10) * magnitude;
    const tickCount = 4;
    const tickValues = Array.from({ length: tickCount + 1 }, (_, index) => (niceMax * index) / tickCount);
    const xForIndex = (index: number) =>
        points.length === 1
            ? padding.left + chartWidth / 2
            : padding.left + (index / (points.length - 1)) * chartWidth;
    const yForValue = (value: number) => padding.top + chartHeight - (value / niceMax) * chartHeight;
    const xTickStep = Math.max(1, Math.ceil(points.length / 6));
    const earningsPath = points
        .map((point, index) => `${index === 0 ? "M" : "L"} ${xForIndex(index)} ${yForValue(point.earnings)}`)
        .join(" ");
    const expensesPath = points
        .map((point, index) => `${index === 0 ? "M" : "L"} ${xForIndex(index)} ${yForValue(point.expenses)}`)
        .join(" ");

    const legendItems = [
        { label: t("transaction.earnings"), color: theme.palette.success.main },
        { label: t("transaction.spendings"), color: theme.palette.error.main },
    ];

    return (
        <Card variant="outlined" sx={{ mb: 3 }}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    {t("report.chart.overTime")}
                </Typography>
                <Box component="svg" viewBox={`0 0 ${width} ${height}`} sx={{ width: "100%", height: "auto", display: "block" }}>
                    {tickValues.map((tick) => {
                        const y = yForValue(tick);
                        return (
                            <g key={tick}>
                                <line
                                    x1={padding.left}
                                    x2={width - padding.right}
                                    y1={y}
                                    y2={y}
                                    stroke={theme.palette.divider}
                                    strokeWidth="1"
                                />
                                <text
                                    x={padding.left - 10}
                                    y={y + 4}
                                    textAnchor="end"
                                    fontSize="11"
                                    fill={theme.palette.text.secondary}
                                >
                                    {formatValue(Math.round(tick * 100) / 100)}
                                </text>
                            </g>
                        );
                    })}
                    {points.map((point, index) =>
                        index % xTickStep === 0 || index === points.length - 1 ? (
                            <text
                                key={`${point.label}-${index}`}
                                x={xForIndex(index)}
                                y={height - padding.bottom + 20}
                                textAnchor="middle"
                                fontSize="11"
                                fill={theme.palette.text.secondary}
                            >
                                {point.label}
                            </text>
                        ) : null
                    )}
                    <path
                        d={earningsPath}
                        fill="none"
                        stroke={theme.palette.success.main}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />
                    <path
                        d={expensesPath}
                        fill="none"
                        stroke={theme.palette.error.main}
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                    />
                    {points.map((point, index) => (
                        <g key={`${point.label}-${index}`}>
                            <circle cx={xForIndex(index)} cy={yForValue(point.earnings)} r="3" fill={theme.palette.success.main} />
                            <circle cx={xForIndex(index)} cy={yForValue(point.expenses)} r="3" fill={theme.palette.error.main} />
                        </g>
                    ))}
                </Box>
                <Box sx={{ display: "flex", gap: 3, mt: 2, flexWrap: "wrap" }}>
                    {legendItems.map((item) => (
                        <Box key={item.label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box sx={{ width: 18, height: 3, borderRadius: 2, bgcolor: item.color }} />
                            <Typography variant="body2">{item.label}</Typography>
                        </Box>
                    ))}
                </Box>
            </CardContent>
        </Card>
    );
};

interface MonthlyAmountSummary {
    year: number;
    month: number;
    earnings: number;
    expenses: number;
}

const buildMonthlyAmountSummaries = (transactions: Transaction[]): MonthlyAmountSummary[] => {
    const enabledTransactions = transactions.filter((transaction) => transaction.enabled !== false);
    if (enabledTransactions.length === 0) return [];

    const totalsByMonth = new Map<string, MonthlyAmountSummary>();
    enabledTransactions.forEach((transaction) => {
        const key = `${transaction.year}-${transaction.month}`;
        const current = totalsByMonth.get(key) ?? {
            year: transaction.year,
            month: transaction.month,
            earnings: 0,
            expenses: 0,
        };
        const amount = parseFloat(transaction.amount || "0") || 0;
        if (transaction.type === "earnings") {
            current.earnings += amount;
        } else {
            current.expenses += amount;
        }
        totalsByMonth.set(key, current);
    });

    const sortedKeys = Array.from(totalsByMonth.keys()).sort((a, b) => {
        const [aYear, aMonth] = a.split("-").map(Number);
        const [bYear, bMonth] = b.split("-").map(Number);
        return aYear - bYear || aMonth - bMonth;
    });
    const first = totalsByMonth.get(sortedKeys[0] ?? "");
    const last = totalsByMonth.get(sortedKeys[sortedKeys.length - 1] ?? "");
    if (!first || !last) return [];

    const summaries: MonthlyAmountSummary[] = [];
    let { year, month } = first;
    while (year < last.year || (year === last.year && month <= last.month)) {
        summaries.push(
            totalsByMonth.get(`${year}-${month}`) ?? { year, month, earnings: 0, expenses: 0 }
        );
        month += 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
    }
    return summaries;
};

const aggregateUniqueItems = (transactions: Transaction[], type: Transaction["type"]): UniqueItemSummary[] =>
    Object.values(
        transactions
            .filter((transaction) => transaction.type === type)
            .reduce<Record<string, UniqueItemSummary>>((acc, transaction) => {
                const name = transaction.name.trim();
                if (!acc[name]) {
                    acc[name] = { name, count: 0, totalAmount: 0 };
                }
                acc[name].count += 1;
                acc[name].totalAmount += parseFloat(transaction.amount || "0") || 0;
                return acc;
            }, {})
    );

const createUniqueItemRankMap = (items: UniqueItemSummary[]) =>
    new Map(
        [...items]
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
            .map((item, index): [string, number] => [item.name, index + 1])
    );

interface TransactionActionsMenuProps {
    transaction: Transaction;
    onEdit: (transaction: Transaction) => void;
    onToggleTransactionEnabled: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
}

const TransactionActionsMenu = ({
    transaction,
    onEdit,
    onToggleTransactionEnabled,
    onDelete,
}: TransactionActionsMenuProps) => {
    const { t } = useTranslation();
    const [actionsAnchorEl, setActionsAnchorEl] = useState<HTMLElement | null>(null);
    const actionsOpen = Boolean(actionsAnchorEl);
    const isTransactionEnabled = transaction.enabled !== false;

    const handleActionsClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        setActionsAnchorEl(event.currentTarget);
    };

    const handleActionsClose = () => {
        setActionsAnchorEl(null);
    };

    const handleEditClick = () => {
        handleActionsClose();
        onEdit(transaction);
    };

    const handleToggleEnabledClick = () => {
        handleActionsClose();
        onToggleTransactionEnabled(transaction);
    };

    const handleDeleteClick = () => {
        handleActionsClose();
        onDelete(transaction);
    };

    return (
        <TableCell align="right">
            <IconButton
                size="small"
                aria-label={t("common.actionsLabel")}
                aria-controls={actionsOpen ? `report-transaction-actions-${transaction.id}` : undefined}
                aria-haspopup="true"
                aria-expanded={actionsOpen ? "true" : undefined}
                onClick={handleActionsClick}
            >
                <MoreVertIcon fontSize="small" />
            </IconButton>
            <Menu
                id={`report-transaction-actions-${transaction.id}`}
                anchorEl={actionsAnchorEl}
                open={actionsOpen}
                onClose={handleActionsClose}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <MenuItem onClick={handleEditClick}>
                    <ListItemIcon>
                        <EditIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{t("common.actions.edit")}</ListItemText>
                </MenuItem>
                <MenuItem
                    onClick={handleToggleEnabledClick}
                    sx={isTransactionEnabled ? undefined : { color: "success.main" }}
                >
                    <ListItemIcon sx={{ color: "inherit" }}>
                        {isTransactionEnabled ? (
                            <BlockIcon fontSize="small" />
                        ) : (
                            <CheckCircleOutlineIcon fontSize="small" />
                        )}
                    </ListItemIcon>
                    <ListItemText>
                        {isTransactionEnabled ? t("common.actions.disable") : t("common.actions.enable")}
                    </ListItemText>
                </MenuItem>
                <MenuItem onClick={handleDeleteClick} sx={{ color: "error.main" }}>
                    <ListItemIcon sx={{ color: "inherit" }}>
                        <DeleteIcon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText>{t("common.actions.delete")}</ListItemText>
                </MenuItem>
            </Menu>
        </TableCell>
    );
};

interface UniqueItemsTableProps {
    title: string;
    items: UniqueItemSummary[];
    rankByName: Map<string, number>;
    sort: TableSort<UniqueItemsSortKey>;
    onSort: (key: UniqueItemsSortKey) => void;
    emptyLabel: string;
}

const UniqueItemsTable = ({ title, items, rankByName, sort, onSort, emptyLabel }: UniqueItemsTableProps) => {
    const { t } = useTranslation();
    const { settings } = useSettings();

    return (
        <Card variant="outlined" sx={{ height: "100%" }}>
            <CardContent sx={{ p: { xs: 1, sm: 2 }, "&:last-child": { pb: { xs: 1, sm: 2 } } }}>
                <Typography variant="subtitle1" gutterBottom>
                    {title}
                </Typography>
                <TableContainer sx={{ overflowX: "auto" }}>
                    <Table size="small" sx={{ minWidth: 480 }}>
                        <TableHead>
                            <TableRow>
                                <TableCell align="center">
                                    <TableSortLabel
                                        active={sort.key === "index"}
                                        direction={sort.direction}
                                        onClick={() => onSort("index")}
                                    >
                                        #
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell>
                                    <TableSortLabel
                                        active={sort.key === "name"}
                                        direction={sort.direction}
                                        onClick={() => onSort("name")}
                                    >
                                        {t("transaction.itemName")}
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="right">
                                    <TableSortLabel
                                        active={sort.key === "count"}
                                        direction={sort.direction}
                                        onClick={() => onSort("count")}
                                    >
                                        {t("report.columns.totalCount")}
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="right">
                                    <TableSortLabel
                                        active={sort.key === "totalAmount"}
                                        direction={sort.direction}
                                        onClick={() => onSort("totalAmount")}
                                    >
                                        {t("report.columns.totalAmount")}
                                    </TableSortLabel>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {items.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} align="center">
                                        {emptyLabel}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                items.map((item, index) => (
                                    <TableRow key={item.name || `empty-${index}`}>
                                        <TableCell align="center">
                                            {rankByName.get(item.name) ?? index + 1}
                                        </TableCell>
                                        <TableCell>{item.name}</TableCell>
                                        <TableCell align="right">{item.count}</TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(item.totalAmount, settings.currency.code)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </CardContent>
        </Card>
    );
};

const ReportPage = () => {
    const { t } = useTranslation();
    const { settings } = useSettings();
    const { transactions, updateTransaction, deleteTransaction, toggleTransactionEnabled } = useTransactions();
    const [selectedYear, setSelectedYear] = useState<number | "all">("all");
    const filteredTransactions =
        selectedYear === "all" ? transactions : transactions.filter((transaction) => transaction.year === selectedYear);
    const availableYears = Array.from(new Set(transactions.map((transaction) => transaction.year))).sort((a, b) => b - a);
    const { totalEarnings, totalSpendings, balance } = useTransactionCalculations(filteredTransactions);
    const {
        isEditDialogOpen,
        initialFormValues,
        handleEditTransaction,
        handleCloseEditDialog,
        handleSaveTransaction,
    } = useTransactionEdit(updateTransaction.mutateAsync, deleteTransaction.mutateAsync);
    const enabledTransactions = filteredTransactions.filter((transaction) => transaction.enabled !== false);
    const enabledEarningsCount = enabledTransactions.filter((transaction) => transaction.type === "earnings").length;
    const enabledExpensesCount = enabledTransactions.filter((transaction) => transaction.type === "spendings").length;
    const earningsCount = filteredTransactions.filter((transaction) => transaction.type === "earnings").length;
    const expensesCount = filteredTransactions.filter((transaction) => transaction.type === "spendings").length;
    const [activeTableTab, setActiveTableTab] = useState<"allItems" | "uniqueItems">("allItems");
    const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
    const [allItemsSort, setAllItemsSort] = useState<TableSort<AllItemsSortKey>>({ key: "date", direction: "desc" });
    const [uniqueItemsSort, setUniqueItemsSort] = useState<TableSort<UniqueItemsSortKey>>({
        key: "count",
        direction: "desc",
    });
    const chronologicalTransactions = [...filteredTransactions].sort((a, b) => {
        const dateDifference = new Date(a.date).getTime() - new Date(b.date).getTime();
        if (dateDifference !== 0) return dateDifference;

        const sortOrderDifference = (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
        if (sortOrderDifference !== 0) return sortOrderDifference;

        return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
    });
    const transactionIndexById = new Map(
        chronologicalTransactions.map((transaction, index): [string, number] => [transaction.id, index + 1])
    );
    const uniqueExpenseItems = aggregateUniqueItems(filteredTransactions, "spendings");
    const uniqueEarningsItems = aggregateUniqueItems(filteredTransactions, "earnings");
    const uniqueExpenseRankByName = createUniqueItemRankMap(uniqueExpenseItems);
    const uniqueEarningsRankByName = createUniqueItemRankMap(uniqueEarningsItems);
    const sortUniqueItems = (items: UniqueItemSummary[], rankByName: Map<string, number>) =>
        [...items].sort((a, b) => {
            const direction = uniqueItemsSort.direction === "asc" ? 1 : -1;
            let result = 0;

            if (uniqueItemsSort.key === "index") {
                result = (rankByName.get(a.name) ?? 0) - (rankByName.get(b.name) ?? 0);
            } else if (uniqueItemsSort.key === "name") {
                result = a.name.localeCompare(b.name);
            } else if (uniqueItemsSort.key === "totalAmount") {
                result = a.totalAmount - b.totalAmount;
            } else {
                result = a.count - b.count;
            }

            if (result !== 0) return result * direction;
            return b.count - a.count || a.name.localeCompare(b.name);
        });
    const sortedUniqueExpenseItems = sortUniqueItems(uniqueExpenseItems, uniqueExpenseRankByName);
    const sortedUniqueEarningsItems = sortUniqueItems(uniqueEarningsItems, uniqueEarningsRankByName);

    const sortedTransactions = [...filteredTransactions].sort((a, b) => {
        const direction = allItemsSort.direction === "asc" ? 1 : -1;
        let result = 0;

        switch (allItemsSort.key) {
            case "index":
                result = (transactionIndexById.get(a.id) ?? 0) - (transactionIndexById.get(b.id) ?? 0);
                break;
            case "date":
                result = new Date(a.date).getTime() - new Date(b.date).getTime();
                break;
            case "name":
                result = a.name.localeCompare(b.name);
                break;
            case "type":
                result = a.type.localeCompare(b.type);
                break;
            case "amount":
                result = (parseFloat(a.amount || "0") || 0) - (parseFloat(b.amount || "0") || 0);
                break;
            case "status":
                result = (a.enabled === false ? 1 : 0) - (b.enabled === false ? 1 : 0);
                break;
        }

        if (result !== 0) return result * direction;
        const dateDifference = new Date(b.date).getTime() - new Date(a.date).getTime();
        return dateDifference !== 0 ? dateDifference : (a.sortOrder ?? 0) - (b.sortOrder ?? 0);
    });

    const handleBackToHome = () => {
        window.location.hash = "/";
    };

    const handleToggleTransactionEnabled = (transaction: Transaction) => {
        const isEnabled = transaction.enabled !== false;
        toggleTransactionEnabled.mutate({ id: transaction.id, enabled: !isEnabled });
    };

    const handleDeleteClick = (transaction: Transaction) => {
        setTransactionToDelete(transaction);
    };

    const handleCancelDelete = () => {
        setTransactionToDelete(null);
    };

    const handleConfirmDelete = () => {
        if (transactionToDelete) {
            deleteTransaction.mutate(transactionToDelete.id);
            setTransactionToDelete(null);
        }
    };

    const handleAllItemsSort = (key: AllItemsSortKey) => {
        setAllItemsSort((current) => ({
            key,
            direction:
                current.key === key
                    ? current.direction === "asc"
                        ? "desc"
                        : "asc"
                    : key === "date" || key === "amount"
                      ? "desc"
                      : "asc",
        }));
    };

    const handleUniqueItemsSort = (key: UniqueItemsSortKey) => {
        setUniqueItemsSort((current) => ({
            key,
            direction:
                current.key === key
                    ? current.direction === "asc"
                        ? "desc"
                        : "asc"
                    : key === "name" || key === "index"
                      ? "asc"
                      : "desc",
        }));
    };

    const buildTopCountSlices = (items: UniqueItemSummary[]) => {
        const sortedItems = [...items].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
        const topItems = sortedItems.slice(0, 5);
        const otherCount = sortedItems.slice(5).reduce((sum, item) => sum + item.count, 0);
        return [
            ...topItems.map((item) => ({ label: item.name || "—", value: item.count })),
            ...(otherCount > 0 ? [{ label: t("report.chart.others"), value: otherCount }] : []),
        ];
    };
    const buildTopAmountSlices = (items: UniqueItemSummary[]) => {
        const sortedItems = [...items].sort(
            (a, b) => b.totalAmount - a.totalAmount || b.count - a.count || a.name.localeCompare(b.name)
        );
        const topItems = sortedItems.slice(0, 5);
        const otherAmount = sortedItems.slice(5).reduce((sum, item) => sum + item.totalAmount, 0);
        return [
            ...topItems.map((item) => ({ label: item.name || "—", value: item.totalAmount })),
            ...(otherAmount > 0 ? [{ label: t("report.chart.others"), value: otherAmount }] : []),
        ];
    };
    const expenseCountSlices = buildTopCountSlices(uniqueExpenseItems);
    const earningsCountSlices = buildTopCountSlices(uniqueEarningsItems);
    const expenseAmountSlices = buildTopAmountSlices(uniqueExpenseItems);
    const earningsAmountSlices = buildTopAmountSlices(uniqueEarningsItems);
    const totalExpenseAmount = uniqueExpenseItems.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalEarningsAmount = uniqueEarningsItems.reduce((sum, item) => sum + item.totalAmount, 0);
    const overTimePoints = buildMonthlyAmountSummaries(enabledTransactions).map((summary) => {
        const monthLabel = new Date(summary.year, summary.month - 1, 1).toLocaleDateString(
            getLocaleByLanguage(settings.language),
            { month: "short" }
        );
        return {
            label: selectedYear === "all" ? `${monthLabel} ${summary.year}` : monthLabel,
            earnings: summary.earnings,
            expenses: summary.expenses,
        };
    });
    const formatCountValue = (value: number) => value.toString();
    const formatAmountValue = (value: number) => formatCurrency(value, settings.currency.code);

    return (
        <Box sx={{ pt: 6 }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 2,
                    mb: 3,
                }}
            >
                <Typography variant="h5">{t("report.title")}</Typography>
                <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={handleBackToHome}>
                    {t("report.backToHome")}
                </Button>
            </Box>

            <Box sx={{ mb: 3, display: "flex", justifyContent: "flex-start" }}>
                <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>{t("transaction.year")}</InputLabel>
                    <Select
                        label={t("transaction.year")}
                        value={selectedYear}
                        onChange={(event) =>
                            setSelectedYear(event.target.value === "all" ? "all" : Number(event.target.value))
                        }
                    >
                        <MenuItem value="all">{t("report.filters.allYears")}</MenuItem>
                        {availableYears.map((year) => (
                            <MenuItem key={year} value={year}>
                                {year}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <ReportStatCard
                    title={t("report.stats.balance")}
                    value={formatCurrency(balance, settings.currency.code)}
                    icon={<AccountBalanceIcon color="success" />}
                />
                <ReportStatCard
                    title={t("summary.earnings")}
                    value={formatCurrency(totalEarnings, settings.currency.code)}
                    icon={<AttachMoneyIcon color="primary" />}
                />
                <ReportStatCard
                    title={t("summary.expenses")}
                    value={formatCurrency(totalSpendings, settings.currency.code)}
                    icon={<MoneyOffIcon color="error" />}
                />
                <ReportStatCard
                    title={t("transaction.earnings")}
                    value={enabledEarningsCount.toString()}
                    icon={<AttachMoneyIcon color="success" />}
                />
                <ReportStatCard
                    title={t("transaction.spendings")}
                    value={enabledExpensesCount.toString()}
                    icon={<MoneyOffIcon color="warning" />}
                />
            </Grid>

            <TransactionDistributionChart
                earningsCount={earningsCount}
                expensesCount={expensesCount}
                totalItemsCount={filteredTransactions.length}
            />

            <EarningsExpensesOverTimeChart points={overTimePoints} formatValue={formatAmountValue} />

            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <ItemsPieChart
                        title={t("report.chart.topEarningsItems")}
                        slices={earningsCountSlices}
                        centerDisplay={earningsCount.toString()}
                        centerLabel={t("report.chart.totalItems")}
                        formatValue={formatCountValue}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <ItemsPieChart
                        title={t("report.chart.topExpenseItems")}
                        slices={expenseCountSlices}
                        centerDisplay={expensesCount.toString()}
                        centerLabel={t("report.chart.totalItems")}
                        formatValue={formatCountValue}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <ItemsPieChart
                        title={t("report.chart.topEarningsAmounts")}
                        slices={earningsAmountSlices}
                        centerDisplay={formatCurrency(totalEarningsAmount, settings.currency.code)}
                        centerLabel={t("report.columns.totalAmount")}
                        formatValue={formatAmountValue}
                    />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                    <ItemsPieChart
                        title={t("report.chart.topExpenseAmounts")}
                        slices={expenseAmountSlices}
                        centerDisplay={formatCurrency(totalExpenseAmount, settings.currency.code)}
                        centerLabel={t("report.columns.totalAmount")}
                        formatValue={formatAmountValue}
                    />
                </Grid>
            </Grid>

            <Card variant="outlined">
                <CardContent sx={{ p: { xs: 1, sm: 2 }, "&:last-child": { pb: { xs: 1, sm: 2 } } }}>
                    <Tabs
                        value={activeTableTab}
                        onChange={(_, value) => setActiveTableTab(value)}
                        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
                    >
                        <Tab value="allItems" label={t("report.tabs.allItems")} />
                        <Tab value="uniqueItems" label={t("report.tabs.uniqueItems")} />
                    </Tabs>
                    {activeTableTab === "allItems" ? (
                        <TableContainer sx={{ overflowX: "auto" }}>
                        <Table size="small" sx={{ minWidth: 700 }}>
                            <TableHead>
                                <TableRow>
                                    <TableCell align="center">
                                        <TableSortLabel
                                            active={allItemsSort.key === "index"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("index")}
                                        >
                                            #
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell>
                                        <TableSortLabel
                                            active={allItemsSort.key === "date"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("date")}
                                        >
                                            {t("report.columns.date")}
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell>
                                        <TableSortLabel
                                            active={allItemsSort.key === "name"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("name")}
                                        >
                                            {t("report.columns.name")}
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell>
                                        <TableSortLabel
                                            active={allItemsSort.key === "type"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("type")}
                                        >
                                            {t("report.columns.type")}
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell align="right">
                                        <TableSortLabel
                                            active={allItemsSort.key === "amount"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("amount")}
                                        >
                                            {t("report.columns.amount")}
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell align="right">
                                        <TableSortLabel
                                            active={allItemsSort.key === "status"}
                                            direction={allItemsSort.direction}
                                            onClick={() => handleAllItemsSort("status")}
                                        >
                                            {t("report.columns.status")}
                                        </TableSortLabel>
                                    </TableCell>
                                    <TableCell align="right">{t("report.columns.actions")}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {sortedTransactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            {t("report.empty")}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    sortedTransactions.map((transaction, index) => {
                                        const isEnabled = transaction.enabled !== false;

                                        return (
                                            <TableRow
                                                key={transaction.id}
                                                sx={{
                                                    opacity: isEnabled ? 1 : 0.7,
                                                    backgroundColor: isEnabled
                                                        ? "transparent"
                                                        : "action.disabledBackground",
                                                }}
                                            >
                                                <TableCell
                                                    align="center"
                                                    sx={{ color: isEnabled ? "text.secondary" : "text.disabled" }}
                                                >
                                                    {transactionIndexById.get(transaction.id) ?? index + 1}
                                                </TableCell>
                                                <TableCell
                                                    sx={{ color: isEnabled ? "text.primary" : "text.disabled" }}
                                                >
                                                    {new Date(transaction.date).toLocaleDateString(
                                                        getLocaleByLanguage(settings.language),
                                                        {
                                                            year: "numeric",
                                                            month: "short",
                                                            day: "numeric",
                                                        }
                                                    )}
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: isEnabled ? "text.primary" : "text.disabled",
                                                        textDecoration: isEnabled ? "none" : "line-through",
                                                    }}
                                                >
                                                    {transaction.name}
                                                </TableCell>
                                                <TableCell
                                                    sx={{ color: isEnabled ? "text.primary" : "text.disabled" }}
                                                >
                                                    {t(`transaction.${transaction.type}`)}
                                                </TableCell>
                                                <TableCell
                                                    align="right"
                                                    sx={{
                                                        color: isEnabled
                                                            ? transaction.type === "earnings"
                                                                ? "success.main"
                                                                : "error.main"
                                                            : "text.disabled",
                                                    }}
                                                >
                                                    {formatCurrency(
                                                        parseFloat(transaction.amount),
                                                        settings.currency.code
                                                    )}
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Chip
                                                        label={
                                                            isEnabled
                                                                ? t("report.status.enabled")
                                                                : t("report.status.disabled")
                                                        }
                                                        color={isEnabled ? "success" : "default"}
                                                        size="small"
                                                        variant="outlined"
                                                    />
                                                </TableCell>
                                                <TransactionActionsMenu
                                                    transaction={transaction}
                                                    onEdit={handleEditTransaction}
                                                    onToggleTransactionEnabled={handleToggleTransactionEnabled}
                                                    onDelete={handleDeleteClick}
                                                />
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                        </TableContainer>
                    ) : (
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, lg: 6 }}>
                                <UniqueItemsTable
                                    title={t("report.unique.expenses")}
                                    items={sortedUniqueExpenseItems}
                                    rankByName={uniqueExpenseRankByName}
                                    sort={uniqueItemsSort}
                                    onSort={handleUniqueItemsSort}
                                    emptyLabel={t("report.empty")}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, lg: 6 }}>
                                <UniqueItemsTable
                                    title={t("report.unique.earnings")}
                                    items={sortedUniqueEarningsItems}
                                    rankByName={uniqueEarningsRankByName}
                                    sort={uniqueItemsSort}
                                    onSort={handleUniqueItemsSort}
                                    emptyLabel={t("report.empty")}
                                />
                            </Grid>
                        </Grid>
                    )}
                </CardContent>
            </Card>

            <Dialog open={!!transactionToDelete} onClose={handleCancelDelete} maxWidth="xs" fullWidth>
                <DialogTitle>
                    <Box display="flex" alignItems="center" gap={1}>
                        <WarningAmberIcon color="warning" />
                        <span>{t("transaction.deleteTitle")}</span>
                    </Box>
                </DialogTitle>
                <DialogContent>
                    <Typography>{t("transaction.deleteConfirmation")}</Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, justifyContent: "flex-end" }}>
                    <Button onClick={handleCancelDelete} color="inherit">
                        {t("common.actions.cancel")}
                    </Button>
                    <Button onClick={handleConfirmDelete} color="error" variant="contained" startIcon={<DeleteIcon />}>
                        {t("common.actions.delete")}
                    </Button>
                </DialogActions>
            </Dialog>
            <TransactionFormDialog
                openDialog={isEditDialogOpen}
                handleCloseDialog={handleCloseEditDialog}
                initialValues={initialFormValues}
                onSubmit={handleSaveTransaction}
                isEditing={!!initialFormValues}
            />
        </Box>
    );
};

export default ReportPage;
