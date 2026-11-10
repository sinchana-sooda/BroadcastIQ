import React from 'react';
import type { ModuleDefinition } from '../../types/modules.ts';
import type { ConnectionStatus } from '../../types/system.ts';
import { RealtimeIntelligenceView } from './RealtimeIntelligenceView.tsx';
import { StoryContextView } from './StoryContextView.tsx';
import { FieldConnectView } from './FieldConnectView.tsx';
import { DisplayEngineView } from './DisplayEngineView.tsx';
import { BroadcastMemoryView } from './BroadcastMemoryView.tsx';

export interface ModuleWorkspaceProps {
  module: ModuleDefinition;
  connectionStatus: ConnectionStatus;
  onRefreshConnection: () => void;
  isCheckingStatus: boolean;
}

export const ModuleWorkspace: React.FC<ModuleWorkspaceProps> = ({
  module,
  connectionStatus,
  onRefreshConnection,
  isCheckingStatus,
}) => {
  switch (module.id) {
    case 'realtime-intelligence':
      return (
        <RealtimeIntelligenceView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
    case 'story-context':
      return (
        <StoryContextView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
    case 'field-connect':
      return (
        <FieldConnectView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
    case 'display-engine':
      return (
        <DisplayEngineView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
    case 'broadcast-memory':
      return (
        <BroadcastMemoryView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
    default:
      return (
        <RealtimeIntelligenceView
          connectionStatus={connectionStatus}
          onRefreshConnection={onRefreshConnection}
          isCheckingStatus={isCheckingStatus}
        />
      );
  }
};
