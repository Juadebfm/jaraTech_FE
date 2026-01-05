import * as React from "react";

type State = { hasError: boolean; error?: Error };

export class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  State
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to console for devs
    // eslint-disable-next-line no-console
    console.error("Uncaught error in React tree:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children as React.ReactElement;

    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
        <div className="max-w-3xl w-full">
          <div className="rounded-lg bg-card/95 border border-border p-6 shadow-elegant">
            <h2 className="text-2xl font-semibold text-primary mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              An unexpected error occurred while rendering the application.
            </p>
            <details className="text-xs text-muted-foreground bg-background/5 p-3 rounded-md">
              <summary className="cursor-pointer">View error details</summary>
              <pre className="whitespace-pre-wrap mt-2 text-xs">
                {this.state.error?.message}
              </pre>
            </details>
            <div className="mt-4">
              <button
                className="px-3 py-2 rounded-md bg-primary text-primary-foreground"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
