import { Component, type ReactNode } from 'react';

/** Shows a calm message instead of a blank page if a screen crashes. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="mb-6 text-lg">صار خطأ في عرض الصفحة. / Something went wrong.</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>أعد التحميل / Reload</button>
      </div>
    );
  }
}
