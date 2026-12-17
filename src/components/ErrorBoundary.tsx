import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export const ErrorBoundary = class extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || "An unexpected error occurred." };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Roastline crashed:", error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="crash">
        <div className="crash__panel">
          <h1 className="crash__title">The studio hit a snag</h1>
          <p className="muted">{this.state.message}</p>
          <p className="muted">
            Your journal is stored in this browser. Reload to continue, or clear the site data if the problem returns.
          </p>
          <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
            Reload the studio
          </button>
        </div>
      </div>
    );
  }
};
