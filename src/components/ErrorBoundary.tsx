import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let displayMsg = error.message || 'An unexpected error occurred.';
    try {
      const parsed = JSON.parse(displayMsg) as { error?: string; operationType?: string };
      if (parsed?.error) {
        displayMsg = `Database ${parsed.operationType || 'request'} failed: ${parsed.error}`;
      }
    } catch {
      // keep original message
    }
    return { hasError: true, message: displayMsg };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-light-surface-container-low flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[28px] bg-light-surface-container-lowest p-8 shadow-sm border border-light-outline-variant/60 flex flex-col items-center text-center gap-4">
            <div className="w-12 h-12 rounded-full bg-light-error-container text-light-error flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="font-headline text-xl font-bold text-light-on-surface">
              Something went wrong
            </h1>
            <p className="font-body text-sm text-light-on-surface-variant break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-sm font-medium hover:bg-light-secondary transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reload Study Hub
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
