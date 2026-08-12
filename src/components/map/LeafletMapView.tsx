import React, {
  useMemo,
  useRef,
  useEffect,
  useCallback,
  useState,
} from 'react';
import {
  StyleSheet,
  View,
  ActivityIndicator,
  type ViewStyle,
} from 'react-native';
import {
  WebView,
  type WebViewMessageEvent,
  type WebViewProps,
} from 'react-native-webview';
import { LocationConfig } from '$/configs/config';
import type { GeoCoordinates } from '$/utils/geo';
import { BISWO_COLORS } from '$/styles';

interface LeafletMapViewProps {
  userLocation: GeoCoordinates | null;
  geofenceCenter: GeoCoordinates;
  radiusMeters?: number;
  inside?: boolean;
  style?: ViewStyle;
  onReady?: () => void;
}

const ACCENT = BISWO_COLORS?.primary?.DEFAULT ?? '#2563EB';
const INSIDE_COLOR = '#2563EB';
const OUTSIDE_COLOR = '#EF4444';

function buildHtml(params: {
  center: GeoCoordinates;
  radiusMeters: number;
  zoom: number;
  tileUrl: string;
  attribution: string;
  color: string;
}): string {
  const { center, radiusMeters, zoom, tileUrl, attribution, color } = params;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; background: #E2E8F0; }
    .pin {
      width: 22px; height: 22px; border-radius: 50%;
      border: 3px solid #fff;
      background: var(--accent);
      box-shadow: 0 4px 10px rgba(0,0,0,0.28);
    }
    .office {
      width: 14px; height: 14px; border-radius: 3px;
      border: 2px solid #fff;
      background: #0F172A;
      box-shadow: 0 2px 6px rgba(0,0,0,0.28);
    }
    .leaflet-control-attribution { font-size: 9px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      function post(type, payload) {
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: type, payload: payload || null }));
        }
      }

      try {
        document.documentElement.style.setProperty('--accent', ${JSON.stringify(
          color,
        )});

        var office = [${center.latitude}, ${center.longitude}];
        var map = L.map('map', { zoomControl: false, attributionControl: true }).setView(office, ${zoom});

        L.tileLayer(${JSON.stringify(tileUrl)}, {
          maxZoom: 19,
          attribution: ${JSON.stringify(attribution)}
        }).addTo(map);

        var geofence = L.circle(office, {
          radius: ${radiusMeters},
          color: ${JSON.stringify(color)},
          weight: 1.5,
          fillColor: ${JSON.stringify(color)},
          fillOpacity: 0.12
        }).addTo(map);

        var userIcon = L.divIcon({
          html: '<div class="pin"></div>',
          className: '',
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        var officeIcon = L.divIcon({
          html: '<div class="office"></div>',
          className: '',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });
        var officeMarker = L.marker(office, { icon: officeIcon }).addTo(map);
        var marker = L.marker(office, { icon: userIcon }).addTo(map);

        window.__setColor = function (c) {
          document.documentElement.style.setProperty('--accent', c);
          geofence.setStyle({ color: c, fillColor: c });
        };

        window.__updateUser = function (lat, lng) {
          var ll = [lat, lng];
          marker.setLatLng(ll);
          var bounds = L.latLngBounds([office, ll]);
          map.fitBounds(bounds, { padding: [28, 28], maxZoom: 17, animate: true });
        };

        window.__updateGeofence = function (lat, lng, radius) {
          office = [lat, lng];
          geofence.setLatLng(office);
          officeMarker.setLatLng(office);
          if (radius) { geofence.setRadius(radius); }
        };

        map.whenReady(function () { post('ready'); });
      } catch (err) {
        post('error', String(err && err.message ? err.message : err));
      }
    })();
    true;
  </script>
</body>
</html>`;
}

const MapWebView = WebView as unknown as React.ForwardRefExoticComponent<
  WebViewProps & React.RefAttributes<WebView>
>;

export default function LeafletMapView({
  userLocation,
  geofenceCenter,
  radiusMeters = LocationConfig.RADIUS_METERS,
  inside = true,
  style,
  onReady,
}: LeafletMapViewProps) {
  const webViewRef = useRef<WebView>(null);
  const readyRef = useRef(false);
  const [loading, setLoading] = useState(true);

  const html = useMemo(
    () =>
      buildHtml({
        center: geofenceCenter,
        radiusMeters,
        zoom: LocationConfig.MAP.DEFAULT_ZOOM,
        tileUrl: LocationConfig.MAP.TILE_URL,
        attribution: LocationConfig.MAP.ATTRIBUTION,
        color: inside ? INSIDE_COLOR : OUTSIDE_COLOR,
      }),
    // Reload only when the office pin or radius changes, not on live GPS.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [geofenceCenter.latitude, geofenceCenter.longitude, radiusMeters],
  );

  const pushUserLocation = useCallback(() => {
    if (!readyRef.current || !userLocation) {
      return;
    }
    webViewRef.current?.injectJavaScript(
      `window.__updateUser && window.__updateUser(${userLocation.latitude}, ${userLocation.longitude}); true;`,
    );
  }, [userLocation]);

  useEffect(() => {
    pushUserLocation();
  }, [pushUserLocation]);

  useEffect(() => {
    if (!readyRef.current) {
      return;
    }
    const color = inside ? INSIDE_COLOR : OUTSIDE_COLOR;
    webViewRef.current?.injectJavaScript(
      `window.__setColor && window.__setColor(${JSON.stringify(color)}); true;`,
    );
  }, [inside]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const data = JSON.parse(event.nativeEvent.data) as { type: string };
        if (data.type === 'ready') {
          readyRef.current = true;
          setLoading(false);
          pushUserLocation();
          onReady?.();
        }
      } catch {
        // ignore malformed messages
      }
    },
    [onReady, pushUserLocation],
  );

  return (
    <View style={[styles.container, style]}>
      <MapWebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        onMessage={handleMessage}
        startInLoadingState={false}
        androidLayerType="hardware"
      />
      {loading && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color={ACCENT} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loader: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
