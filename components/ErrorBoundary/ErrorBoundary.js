import { Component } from 'react';
import { reportError } from '../../utils/analytics';
import styles from './ErrorBoundary.module.scss';

export default class ErrorBoundary extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch(error) {
    reportError('page_crash', error);
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className={styles.broken}>
        <h1 className="text-brand-purple">Something broke on this page</h1>
        <p>That&apos;s on us, not you. Anything you&apos;d already saved is still saved.</p>
        <div className={styles.actions}>
          <button type="button" className="button-primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <button type="button" className="button-secondary" onClick={() => window.location.assign('/')}>
            Go to the homepage
          </button>
        </div>
      </main>
    );
  }
}
