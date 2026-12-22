import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Montaji ErrorBoundary caught an unhandled error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.hash = '';
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-page flex items-center justify-center p-4 text-right font-sans" dir="rtl">
          <div className="max-w-md w-full bg-surface rounded-xl p-8 border border-line space-y-6 text-center">
            <div className="w-16 h-16 rounded-lg bg-raised text-gold flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-semibold text-ink">
                حدث خطأ غير متوقع في الصفحة
              </h1>
              <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
                نعتذر عن هذا الخطأ التقني. المنظومة تعمل بأمان وتم حماية بياناتك المحفوظة. يرجى تجربة إعادة التحميل أو العودة للرئيسية.
              </p>
            </div>

            {this.state.error?.message && (
              <div className="bg-raised p-3 rounded-lg text-left tabular-nums text-xs text-ink-2 truncate border border-line" dir="ltr">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:flex-1 py-3 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
              >
                <RefreshCw className="w-4 h-4" />
                <span>إعادة تحميل الصفحة</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="w-full sm:flex-1 py-3 bg-raised hover:bg-hover text-ink-2 font-medium rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer border border-line"
              >
                <Home className="w-4 h-4" />
                <span>العودة للرئيسية</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
