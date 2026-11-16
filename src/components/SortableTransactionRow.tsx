import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem, TableCell, TableRow } from "@mui/material";
import { useState } from "react";
import { useAppSettings } from "../hooks/useAppSettings";
import { useTranslation } from "react-i18next";
import type { Transaction } from "../types";
import { formatCurrency } from "../utils/currencyUtils";

interface SortableTransactionRowProps {
    transaction: Transaction;
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction, e: React.MouseEvent) => void;
    onToggleTransactionEnabled: (transaction: Transaction) => void;
}

export const SortableTransactionRow = ({
    transaction,
    onEdit,
    onDelete,
    onToggleTransactionEnabled,
}: SortableTransactionRowProps) => {
    const { t } = useTranslation();
    const { settings } = useAppSettings();
    const [actionsAnchorEl, setActionsAnchorEl] = useState<HTMLElement | null>(null);
    const actionsOpen = Boolean(actionsAnchorEl);
    const isTransactionEnabled = transaction.enabled !== false;
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: transaction.id,
        transition: {
            duration: 150,
            easing: "cubic-bezier(0.25, 1, 0.5, 1)",
        },
    });

    // Add touch-action and user-select to prevent default touch behaviors
    const dragHandleProps = {
        ...attributes,
        ...listeners,
        style: {
            touchAction: "none" as const,
            WebkitUserSelect: "none" as const,
            userSelect: "none" as const,
        },
    };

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

    const handleDeleteClick = (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        handleActionsClose();
        onDelete(transaction, event);
    };

    const handleToggleEnabledClick = () => {
        handleActionsClose();
        onToggleTransactionEnabled(transaction);
    };

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1 : "auto",
        position: "relative",
    } as React.CSSProperties;

    return (
        <TableRow
            ref={setNodeRef}
            aria-disabled={!isTransactionEnabled}
            style={style}
            sx={{
                opacity: isTransactionEnabled ? 1 : 0.7,
                backgroundColor: isTransactionEnabled ? "transparent" : "action.disabledBackground",
                "&:hover": {
                    backgroundColor: "action.hover",
                },
                cursor: isDragging ? "grabbing" : "grab",
                touchAction: "none",
                ...(isDragging && {
                    "& td": {
                        borderBottom: "1px solid rgba(224, 224, 224, 1)",
                    },
                }),
            }}
        >
            <TableCell
                {...dragHandleProps}
                sx={{
                    width: 40,
                    p: 0,
                    textAlign: "center",
                    cursor: isDragging ? "grabbing" : "grab",
                    "&:active": {
                        cursor: "grabbing" as const,
                        backgroundColor: "action.hover",
                    },
                    // Increase touch target size for better mobile experience
                    "&::before": {
                        position: "absolute",
                        top: "-10px",
                        right: "-10px",
                        bottom: "-10px",
                        left: "-10px",
                    },
                }}
            >
                <DragIndicatorIcon
                    sx={{
                        color: isTransactionEnabled ? "action.active" : "action.disabled",
                        opacity: 0.7,
                        "&:hover": {
                            opacity: 1,
                        },
                    }}
                />
            </TableCell>
            <TableCell
                sx={{
                    color: isTransactionEnabled ? "text.primary" : "text.disabled",
                    textDecoration: isTransactionEnabled ? "none" : "line-through",
                }}
            >
                {transaction.name}
            </TableCell>
            <TableCell
                align="right"
                sx={{
                    color: isTransactionEnabled
                        ? transaction.type === "earnings"
                            ? "success.main"
                            : "error.main"
                        : "text.disabled",
                }}
            >
                {formatCurrency(parseFloat(transaction.amount), settings?.currency.code)}
            </TableCell>
            <TableCell sx={{ color: isTransactionEnabled ? "text.primary" : "text.disabled" }}>
                {t(`transaction.${transaction.type}`)}
            </TableCell>
            <TableCell align="right">
                <IconButton
                    size="small"
                    aria-label={t("common.actionsLabel")}
                    aria-controls={actionsOpen ? `transaction-actions-${transaction.id}` : undefined}
                    aria-haspopup="true"
                    aria-expanded={actionsOpen ? "true" : undefined}
                    onClick={handleActionsClick}
                >
                    <MoreVertIcon fontSize="small" />
                </IconButton>
                <Menu
                    id={`transaction-actions-${transaction.id}`}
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
        </TableRow>
    );
};
