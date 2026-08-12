import * as React from 'react';
import type {
  NavigationContainerRef,
  ParamListBase,
} from '@react-navigation/native';
import { Logger } from '$/utils/logger';

export const isReadyRef: { current: boolean } = { current: false };

export const navigationRef =
  React.createRef<NavigationContainerRef<ParamListBase>>();

type QueuedNavAction = { name: string; params?: object };

const navQueue: QueuedNavAction[] = [];

export function navigate<RouteName extends keyof ParamListBase>(
  name: RouteName,
  params?: ParamListBase[RouteName],
): void {
  if (isReadyRef.current && navigationRef.current) {
    navigationRef.current.navigate(name as string, params);
  } else {
    navQueue.push({ name: name as string, params: params as object });
    Logger.debug(`[Navigation] Queued "${String(name)}"`);
  }
}

export function flushNavigationQueue(): void {
  if (!navigationRef.current) {
    return;
  }
  while (navQueue.length > 0) {
    const action = navQueue.shift();
    if (action) {
      navigationRef.current.navigate(action.name, action.params);
    }
  }
}
