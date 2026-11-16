import AssessmentIcon from "@mui/icons-material/Assessment";
import { Box, Button } from "@mui/material";
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useTransactionCalculations } from "../hooks/useTransactionCalculations";
import { useTransactionEdit } from "../hooks/useTransactionEdit";
import { useTransactionForm } from "../hooks/useTransactionForm";
import { useTransactions } from "../hooks/useTransactions";
import type { FormValues, Transaction } from "../types";
import { DateSearchBar } from "./DateSearchBar";
import DebugView from "./DebugView";
import { SummaryCards } from "./SummaryCards";
import TransactionFormDialog from "./TransactionFormDialog";
import { TransactionList } from "./TransactionList";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface DateRange {
    start: Dayjs | null;
    end: Dayjs | null;
}

interface AppContentProps {
    onNavigateToReport?: () => void;
}

const AppContent = ({ onNavigateToReport }: AppContentProps) => {
    const { t } = useTranslation();
    const { createEmptyTransactionItem } = useTransactionForm();
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [dateRange, setDateRange] = useState<DateRange>({
        start: null,
        end: null,
    });

    const { transactions, updateTransaction, addTransaction, deleteTransaction, toggleTransactionEnabled } =
        useTransactions();

    // Filter transactions based on date range if provided
    const filteredTransactions = (() => {
        if (!dateRange.start && !dateRange.end) return transactions;

        const startDate = dateRange.start?.startOf("day");
        const endDate = dateRange.end?.endOf("day");

        return transactions.filter((tx) => {
            const txDate = dayjs(tx.date);
            const isAfterStart = !startDate || txDate.isSameOrAfter(startDate, "day");
            const isBeforeEnd = !endDate || txDate.isSameOrBefore(endDate, "day");
            return isAfterStart && isBeforeEnd;
        });
    })();

    const { totalEarnings, totalSpendings, balance } = useTransactionCalculations(filteredTransactions);

    const {
        isEditDialogOpen,
        initialFormValues,
        handleEditTransaction,
        handleCloseEditDialog,
        handleSaveTransaction,
        handleDeleteTransaction,
    } = useTransactionEdit(updateTransaction.mutateAsync, deleteTransaction.mutateAsync);

    const handleAddTransaction = (values: FormValues) => {
        addTransaction.mutate(values);
        handleCloseAddDialog();
    };

    const handleOpenAddDialog = (date?: string) => {
        if (date) {
            setSelectedDate(date);
            setIsAddDialogOpen(true);
        } else {
            setSelectedDate(null);
            setIsAddDialogOpen(true);
        }
    };

    const handleCloseAddDialog = () => {
        setIsAddDialogOpen(false);
    };

    const handleToggleTransactionEnabled = (transaction: Transaction) => {
        const isEnabled = transaction.enabled !== false;
        toggleTransactionEnabled.mutate({ id: transaction.id, enabled: !isEnabled });
    };

    return (
        <Box
            sx={{
                pt: 6,
                px: 1,
                pb: 3,
            }}
        >
            {onNavigateToReport && (
                <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 2 }}>
                    <Button variant="outlined" startIcon={<AssessmentIcon />} onClick={onNavigateToReport}>
                        {t("report.title")}
                    </Button>
                </Box>
            )}
            <SummaryCards totalEarnings={totalEarnings} totalSpendings={totalSpendings} balance={balance} />
            <DateSearchBar dateRange={dateRange} onDateChange={setDateRange} />
            <TransactionList
                transactions={filteredTransactions}
                onEditTransaction={handleEditTransaction}
                onDeleteTransaction={handleDeleteTransaction}
                onToggleTransactionEnabled={handleToggleTransactionEnabled}
                onAddTransaction={handleOpenAddDialog}
            />
            <TransactionFormDialog
                openDialog={isEditDialogOpen}
                handleCloseDialog={handleCloseEditDialog}
                initialValues={initialFormValues}
                onSubmit={handleSaveTransaction}
                isEditing={!!initialFormValues}
            />
            <TransactionFormDialog
                openDialog={isAddDialogOpen}
                handleCloseDialog={handleCloseAddDialog}
                initialValues={
                    selectedDate
                        ? {
                              ...createEmptyTransactionItem(),
                              startDay: new Date(selectedDate).getDate(),
                              endDay: new Date(selectedDate).getDate(),
                              month: new Date(selectedDate).getMonth() + 1,
                              year: new Date(selectedDate).getFullYear(),
                              dayRangeType: "single" as const,
                              items: [
                                  {
                                      id: crypto.randomUUID(),
                                      type: "spendings" as const,
                                      name: "",
                                      amount: "",
                                      sortOrder: 0, // Default sort order for new items
                                      enabled: true,
                                  },
                              ],
                          }
                        : null
                }
                onSubmit={handleAddTransaction}
                isEditing={false}
            />
            <DebugView />
        </Box>
    );
};

export default AppContent;
