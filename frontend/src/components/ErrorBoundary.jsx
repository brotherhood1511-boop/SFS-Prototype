// ============================================================================
// ErrorBoundary.jsx
//
// Catches render-time errors anywhere below it in the tree and swaps in a
// fallback UI instead of letting React unmount the whole app to a blank
// white screen. Error boundaries must be class components -- there's still
// no hook equivalent for getDerivedStateFromError/componentDidCatch as of
// React 19.
//
// Wrapped around the whole app once in main.jsx (outside BrowserRouter),
// rather than per-page, so it also catches anything that goes wrong in
// routing/context setup itself. Because of that, the fallback can't use
// <Link>/useNavigate (no Router above it) -- it falls back to a real page
// load instead, which is fine for a crash-recovery screen.
// ============================================================================

import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught a render error:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.assign('/');
  };

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    return (
      <div className="app-content">
        <h1 className="page-title">Something went wrong</h1>
        <div className="status-banner error">{error.message}</div>
        <p>
          <button type="button" className="button" onClick={this.handleReload}>
            Reload app
          </button>
        </p>
      </div>
    );
  }
}
