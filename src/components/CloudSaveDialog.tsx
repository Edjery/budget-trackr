import { Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Snackbar, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useDataManagement } from "../hooks/useDataManagement";
import { cloudSaveService } from "../services/cloudSaveService";

interface Props { open: boolean; onClose: () => void; }

export default function CloudSaveDialog({ open, onClose }: Props) {
    const { exportAllData, importAllData } = useDataManagement();
    const [mode, setMode] = useState<"menu" | "upload" | "load">("menu");
    const [uploadOption, setUploadOption] = useState<"new" | "overwrite" | null>(null);
    const [keyInput, setKeyInput] = useState(() => localStorage.getItem("lastAccessKey") || "");
    const [generatedKey, setGeneratedKey] = useState(() => localStorage.getItem("lastAccessKey") || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [confirmOverwrite, setConfirmOverwrite] = useState(false);
    const [confirmLoad, setConfirmLoad] = useState(false);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: "success" | "error" | "info" | "warning" }>({ open: false, message: "", severity: "info" });
    const showSnackbar = (message: string, severity: "success" | "error" | "info" | "warning" = "info") => setSnackbar({ open: true, message, severity });

    const reset = () => { setMode("menu"); setUploadOption(null); setKeyInput(""); setConfirmOverwrite(false); setConfirmLoad(false); setError(""); };

    const handleClose = () => { reset(); onClose(); };

    const saveKeyLocally = (key: string) => {
        setGeneratedKey(key);
        localStorage.setItem("lastAccessKey", key);
    };

    const doUploadNew = async () => {
        setLoading(true);
        try {
            const data = exportAllData();
            const res = await cloudSaveService.createNew({ settings: data.settings, transactions: data.transactions });
            saveKeyLocally(res.accessKey);
            showSnackbar("Cloud save created.", "success");
        } catch (e: any) {
            const msg = e.message || "Upload failed";
            setError(msg);
            showSnackbar(msg, "error");
        } finally { setLoading(false); }
    };

    const doOverwrite = async () => {
        if (!confirmOverwrite) { setConfirmOverwrite(true); return; }
        setLoading(true);
        try {
            const data = exportAllData();
            await cloudSaveService.overwrite(keyInput.trim(), { settings: data.settings, transactions: data.transactions });
            showSnackbar("Cloud save overwritten.", "success");
            setConfirmOverwrite(false);
        } catch (e: any) {
            const msg = e.message || "Overwrite failed";
            setError(msg);
            showSnackbar(msg, "error");
        } finally { setLoading(false); }
    };

    const doLoad = async () => {
        if (!confirmLoad) { setConfirmLoad(true); return; }
        setLoading(true);
        try {
            const res = await cloudSaveService.load(keyInput.trim());
            await importAllData({ settings: res.settings, transactions: res.transactions });
            showSnackbar("Data loaded. Reloading...", "success");
            setTimeout(() => window.location.reload(), 1500);
        } catch (e: any) {
            const msg = e.message || "Load failed";
            setError(msg);
            showSnackbar(msg, "error");
        } finally { setLoading(false); }
    };

    const copyKey = async () => {
        try { await navigator.clipboard.writeText(generatedKey); showSnackbar("Copied", "success"); } catch { showSnackbar("Copy failed", "error"); }
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Cloud Save</DialogTitle>
            <DialogContent>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {mode === "menu" && (
                    <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
                        <Button variant="contained" fullWidth onClick={() => setMode("upload")}>Upload Data</Button>
                        <Button variant="outlined" fullWidth onClick={() => setMode("load")}>Load Data</Button>
                    </Box>
                )}

                {mode === "upload" && uploadOption === null && (
                    <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
                        <Button variant="contained" onClick={() => { setUploadOption("new"); doUploadNew(); }} disabled={loading}>Upload New</Button>
                        <Button variant="outlined" onClick={() => setUploadOption("overwrite")}>Overwrite Existing Save</Button>
                        <Button onClick={() => setMode("menu")} color="inherit">Back</Button>
                    </Box>
                )}

                {mode === "upload" && uploadOption === "new" && (
                    <Box sx={{ mt: 1 }}>
                        {loading && <CircularProgress size={24} />}
                        {generatedKey && (
                            <>
                                <Typography variant="body1" paragraph>Your access key (save it!):</Typography>
                                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                                    <TextField value={generatedKey} fullWidth size="small" InputProps={{ readOnly: true }} />
                                    <Button onClick={copyKey} variant="outlined">Copy</Button>
                                </Box>
                                <Alert severity="warning" sx={{ mt: 2 }}>This key is required to access your saved data later. Keep it safe.</Alert>
                            </>
                        )}
                        <Button onClick={reset} sx={{ mt: 2 }} color="inherit">Done</Button>
                    </Box>
                )}

                {mode === "upload" && uploadOption === "overwrite" && (
                    <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField label="Access Key" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} fullWidth size="small" />
                        {confirmOverwrite && <Alert severity="warning">This will overwrite existing cloud data. Confirm?</Alert>}
                        <Box sx={{ display: "flex", gap: 1 }}>
                            <Button variant="contained" onClick={doOverwrite} disabled={loading || !keyInput.trim()}>{confirmOverwrite ? "Confirm Overwrite" : "Overwrite"}</Button>
                            <Button onClick={() => { setUploadOption(null); setConfirmOverwrite(false); }} color="inherit">Back</Button>
                        </Box>
                    </Box>
                )}

                {mode === "load" && (
                    <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                        <TextField label="Access Key" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} fullWidth size="small" />
                        {confirmLoad && <Alert severity="warning">This will replace your current data. Confirm?</Alert>}
                        <Box sx={{ display: "flex", gap: 1 }}>
                            <Button variant="contained" onClick={doLoad} disabled={loading || !keyInput.trim()}>{confirmLoad ? "Confirm Load" : "Load"}</Button>
                            <Button onClick={() => { setMode("menu"); setConfirmLoad(false); }} color="inherit">Back</Button>
                        </Box>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary">Close</Button>
            </DialogActions>
            <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert onClose={() => setSnackbar(s => ({ ...s, open: false }))} severity={snackbar.severity} variant="filled" sx={{ width: "100%" }}>{snackbar.message}</Alert>
            </Snackbar>
        </Dialog>
    );
}
