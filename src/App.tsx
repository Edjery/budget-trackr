import { Box, CssBaseline, ThemeProvider } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import AppContent from "./components/AppContent";
import { AppHeader } from "./components/AppHeader";
import { useSettings } from "./hooks/useSettings";
import ReportPage from "./pages/ReportPage";
import { createAppTheme } from "./theme";

type AppPage = "home" | "report";

const getPageFromHash = (): AppPage => (window.location.hash === "#/report" ? "report" : "home");

function App() {
    const { settings, updateTheme } = useSettings();
    const [page, setPage] = useState<AppPage>(getPageFromHash);
    const darkMode = settings?.appearance?.theme === "dark";

    const theme = useMemo(() => createAppTheme(darkMode ? "dark" : "light"), [darkMode]);

    const toggleDarkMode = () => {
        const newTheme = darkMode ? "light" : "dark";
        updateTheme(newTheme);
    };

    useEffect(() => {
        const handleHashChange = () => setPage(getPageFromHash());
        window.addEventListener("hashchange", handleHashChange);
        return () => window.removeEventListener("hashchange", handleHashChange);
    }, []);

    const navigateToReport = () => {
        window.location.hash = "/report";
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                }}
            >
                <AppHeader onToggleDarkMode={toggleDarkMode} darkMode={darkMode} />
                <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                    {page === "report" ? <ReportPage /> : <AppContent onNavigateToReport={navigateToReport} />}
                </Box>
            </Box>
        </ThemeProvider>
    );
}

export default App;
