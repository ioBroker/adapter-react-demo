import React from 'react';
import { Alert } from '@mui/material';

/** Shows the error of a demonstrated component instead of breaking the whole page */
export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error(`Error in component "${this.props.name}":`, error, info?.componentStack);
    }

    render() {
        if (this.state.error) {
            return (
                <Alert
                    severity="error"
                    sx={{ m: 1 }}
                >
                    <div>
                        {this.props.title}: {this.props.name}
                    </div>
                    <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>
                        {this.state.error.stack || String(this.state.error)}
                    </pre>
                </Alert>
            );
        }
        return this.props.children;
    }
}
