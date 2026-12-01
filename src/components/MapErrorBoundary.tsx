import { Component, type ErrorInfo, type ReactNode } from "react";

interface MapErrorBoundaryProps {
  children: ReactNode;
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

export class MapErrorBoundary extends Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  state: MapErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): MapErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("Map rendering error:", error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="map-fallback" role="alert">
          <p className="map-fallback-title">
            Map preview temporarily unavailable
          </p>
          <p className="map-fallback-text">
            Scenario calculations and dashboard metrics remain active.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
