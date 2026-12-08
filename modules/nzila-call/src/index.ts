import { NativeModule, requireNativeModule } from 'expo';

export type CallEvent = {
  state: 'incoming' | 'outgoing' | 'active' | 'idle' | 'save' | 'validation';
  phone?: string;
  title?: string;
  content?: string;
  message?: string;
};

export type PendingCallNote = {
  phone: string;
  title: string;
  content: string;
};

export interface NzilaCallModule extends NativeModule {
  startListener(): void;
  stopListener(): void;
  openPermissionSettings(): void;
  openOverlaySettings(): void;
  getPendingCall(): CallEvent | null;
  getPendingCallNote(): PendingCallNote | null;
  clearPendingCallNote(): void;
}

export default requireNativeModule<NzilaCallModule>('NzilaCall');
