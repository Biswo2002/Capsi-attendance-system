import React, { Component, type ReactNode, type ErrorInfo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Logger } from '$/utils/logger';
import { colors } from '$/shared/theme/colors';
import { getHeight, getMargin, getWidth } from '$/components/helper';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    Logger.captureException(error, {
      componentStack: errorInfo.componentStack ?? undefined,
      source: 'ErrorBoundary',
    });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>
            We encountered an unexpected error. Please try again.
          </Text>
          <TouchableOpacity style={styles.button} onPress={this.handleRetry}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: getMargin(24),
    backgroundColor: colors.background,
  },
  title: {
    fontSize: getWidth(20),
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: getMargin(12),
  },
  message: {
    fontSize: getWidth(14),
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: getMargin(24),
    lineHeight: getHeight(20),
  },
  button: {
    backgroundColor: colors.primary,
    paddingVertical: getMargin(12),
    paddingHorizontal: getMargin(32, true),
    borderRadius: getWidth(8),
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: getWidth(16),
    fontWeight: '600',
  },
});

export default ErrorBoundary;
