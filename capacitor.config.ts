import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.f7developer.voltcore',
  appName: 'VOLT CORE',
  webDir: 'dist',
  backgroundColor: '#040c10',
  android: {
    backgroundColor: '#040c10',
    allowMixedContent: false,
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
      keystoreAliasPassword: undefined,
      keystorePassword: undefined,
    },
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'disable',
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#040c10',
    },
  },
};

export default config;
