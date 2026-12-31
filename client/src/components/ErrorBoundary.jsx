import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[ADITYA UI error]', error?.message || 'Unknown error');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface-void text-on-surface flex flex-col items-center justify-center gap-gutter-lg p-gutter-xl text-center">
          <h1 className="font-headline text-headline-lg">ADITYA ran into an unexpected problem</h1>
          <p className="font-body text-body-md text-on-surface-variant">Your conversations are saved locally. Reload to continue.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-gutter-lg py-gutter-md rounded-md bg-primary-container text-on-primary-container font-label text-label-lg"
          >
            Reload ADITYA
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
