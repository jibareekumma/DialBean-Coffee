
import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import "../../styles/authentication/Register.scss";

import usernameIcon from "/icons/username.png"
import mailIcon from "/icons/mail.png"
import passwordIcon from "/icons/password.png"
import eyeIcon from "/icons/eye.png"
import googleIcon from "/icons/google.png"
import { useNavigate } from "react-router-dom";
import { authenticate } from "../../lib/auth";

const Register = function (): ReactElement {

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async function (event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError("");
        setLoading(true);

        try {
            await authenticate("register", {
                full_name: form.get("fullname"),
                email: form.get("email"),
                password: form.get("password"),
                confirm_password: form.get("confirmPassword"),
            }, false);
            navigate("/app#/studio", { replace: true });
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (

        <main className="register-page min-h-screen w-full flex items-center justify-center">

            <section className="register-card">

                <div className="register-form-container">

                    <div className="register-brand hidden lg:flex items-center">

                        <img
                            className="small-icon"
                            src="/icons/icon-logo.png"
                            alt="DialBean logo"
                        />

                        <h2 className="register-brand-name">
                            DialBean
                        </h2>

                    </div>


                    <div className="register-heading">

                        <h1 className="register-title">
                            Create your
                            <span>account</span>
                        </h1>

                        <p className="register-subtitle">
                            A better coffee ritual starts here.
                        </p>

                        <div className="register-heading-line"></div>

                    </div>


                    <form className="register-form" onSubmit={handleSubmit}>

                        <div className="register-field flex items-center">

                            <img className="register-field-icon small-icon"
                                src={usernameIcon}
                            />

                            <input
                                type="text"
                                name="fullname"
                                placeholder="Full name"
                                autoComplete="name"
                                required
                            />

                        </div>


                        <div className="register-field flex items-center">

                            <img className="register-field-icon small-icon"
                                src={mailIcon}
                            />

                            <input
                                type="email"
                                name="email"
                                placeholder="Email address"
                                autoComplete="email"
                                required
                            />

                        </div>


                        <div className="register-field flex items-center">

                            <img className="register-field-icon small-icon"
                                src={passwordIcon}
                            />

                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="register-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                <img className="small-icon"
                                    src={eyeIcon}
                                />
                            </button>

                        </div>


                        <div className="register-field flex items-center">

                            <img className="register-field-icon small-icon"
                                src={passwordIcon}
                            />

                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm password"
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="register-password-toggle"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                aria-label="Toggle confirm password visibility"
                            >
                                <img className="small-icon"
                                    src={eyeIcon}
                                />
                            </button>

                        </div>


                        <div className="register-terms flex items-start">

                            <input
                                type="checkbox"
                                id="register-terms"
                                required
                            />

                            <label htmlFor="register-terms">

                                I agree to the{" "}

                                <a href="/terms">
                                    Terms of Service
                                </a>

                                {" "}and{" "}

                                <a href="/privacy">
                                    Privacy Policy
                                </a>

                            </label>

                        </div>


                        {error && (
                            <p className="register-error text-sm text-red-500" role="alert">
                                {error}
                            </p>
                        )}


                        <button
                            type="submit"
                            className="register-submit-button w-full flex items-center justify-center"
                            disabled={loading}
                        >

                            {loading ? "Creating account..." : "Create account"}

                            <span className="register-submit-icon">
                                →
                            </span>

                        </button>


                        <div className="register-divider flex items-center">

                            <span></span>

                            <p>or continue with</p>

                            <span></span>

                        </div>


                        <button
                            type="button"
                            className="register-google-button w-full flex items-center justify-center"
                        >

                            <img className="register-google-icon small-icon"
                                src={googleIcon}
                            />

                            Continue with Google

                        </button>


                        <div className="register-signin">

                            <p>
                                Already have an account?{" "}

                                <a
                                    onClick={() => navigate("/login")}
                                >
                                    Sign in
                                </a>
                            </p>

                        </div>

                    </form>

                </div>


                <div className="register-visual relative overflow-hidden flex flex-col">

                    <div className="register-visual-header flex lg:hidden items-center justify-between">

                        <div className="register-visual-brand flex items-center">

                            <img
                                src="/icons/icon-logo.png"
                                alt="DialBean logo"
                            />

                            <h2>DialBean</h2>

                        </div>

                    </div>

                    <div className="register-image-placeholder relative flex flex-1 items-center justify-center">

                    </div>

                </div>

            </section>

        </main>

    );

};

export default Register;