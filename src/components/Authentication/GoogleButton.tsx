
import { useEffect, useState } from "react";
import type { MouseEvent, ReactElement } from "react";
import { useNavigate } from "react-router-dom";

import googleIcon from "/icons/google.png"
import { authenticateWithGoogle } from "../../lib/auth";
import { loadGoogle, requestGoogleCode } from "../../lib/google";

const GoogleButton = function (): ReactElement {

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        loadGoogle();
    }, []);

    const handleClick = async function (event: MouseEvent<HTMLButtonElement>) {
        const form = event.currentTarget.form;
        const remember = form ? new FormData(form).get("remember") === "on" : false;
        setError("");
        setLoading(true);

        try {
            const code = await requestGoogleCode();
            await authenticateWithGoogle(code, remember);
            navigate("/app#/studio", { replace: true });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                type="button"
                className="register-google-button w-full flex items-center justify-center"
                onClick={handleClick}
                disabled={loading}
            >

                <img className="register-google-icon small-icon"
                    src={googleIcon}
                    alt=""
                />

                {loading ? "Connecting..." : "Continue with Google"}

            </button>

            {error && (
                <p className="register-error text-sm text-red-500" role="alert">
                    {error}
                </p>
            )}
        </>
    );

};

export default GoogleButton;