
type CodeClientConfig = {
    client_id: string;
    scope: string;
    ux_mode: "popup";
    select_account: boolean;
    callback: (response: { code?: string }) => void;
    error_callback: () => void;
};

declare global {
    interface Window {
        google?: {
            accounts: {
                oauth2: {
                    initCodeClient: (config: CodeClientConfig) => { requestCode: () => void };
                };
            };
        };
    }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export const loadGoogle = function (): void {
    if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onerror = () => script.remove();
    document.head.appendChild(script);
};

export const requestGoogleCode = function (): Promise<string> {
    return new Promise((resolve, reject) => {
        const oauth2 = window.google?.accounts.oauth2;

        if (!CLIENT_ID || !oauth2) {
            loadGoogle();
            reject(new Error("Google sign in is not ready. Please try again."));
            return;
        }

        const cancelled = () => reject(new Error("Google sign in was cancelled."));

        oauth2.initCodeClient({
            client_id: CLIENT_ID,
            scope: "openid email profile",
            ux_mode: "popup",
            select_account: true,
            callback: (response) => (response.code ? resolve(response.code) : cancelled()),
            error_callback: cancelled,
        }).requestCode();
    });
};