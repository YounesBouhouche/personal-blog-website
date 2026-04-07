import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Provider as JotaiProvider } from "jotai";
import { AuthProvider } from "./providers/AuthProvider.tsx";
import ThemeApplier from "./components/layout/ThemeApplier.tsx";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { jotaiStore } from "@/store/jotaiStore";
import { Toaster } from "sonner";

const queryClient = new QueryClient(
  {
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
      },
    }
  }
);

if (document.getElementById("root")) {
  const root = document.getElementById("root")!;
  createRoot(root).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <JotaiProvider store={jotaiStore}>
          <ThemeApplier />
          <AuthProvider>
            <App />
            <Toaster
              position="top-right"
              theme="system"
              toastOptions={{
                classNames: {
                  toast: "border border-border bg-background text-foreground shadow-lg",
                  title: "text-foreground",
                  description: "text-muted-foreground",
                  closeButton: "border-border bg-background text-foreground",
                  actionButton: "bg-primary text-primary-foreground",
                  cancelButton: "bg-secondary text-secondary-foreground",
                  success: "border-primary/40",
                  error: "border-destructive/50 text-destructive",
                  warning: "border-primary/50",
                  info: "border-border",
                },
              }}
            />
          </AuthProvider>
        </JotaiProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
