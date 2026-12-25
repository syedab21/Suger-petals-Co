import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="cod-page">
          <div className="cod-container" style={{ maxWidth: 560 }}>
            <div className="cod-card" style={{ textAlign: 'center' }}>
              <h1>Something went wrong</h1>
              <p className="cod-muted">{this.state.error?.message || 'Unexpected render error.'}</p>
              <button
                type="button"
                className="fb-btn fb-btn--primary"
                onClick={() => {
                  this.setState({ error: null });
                  window.location.href = import.meta.env.BASE_URL || '/';
                }}
              >
                Return to Storefront
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
