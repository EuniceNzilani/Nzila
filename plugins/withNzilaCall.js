const { AndroidConfig, withAndroidManifest, withMainActivity } = require('@expo/config-plugins');

function withNzilaCall(config) {
  config = withAndroidManifest(config, manifestConfig => {
    const manifest = manifestConfig.modResults;
    manifest.manifest.$ = manifest.manifest.$ || {};

    manifest.manifest['uses-permission'] ||= [];
    const permissions = [
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
      'android.permission.READ_PHONE_STATE',
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.READ_CALL_LOG',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_PHONE_CALL',
      'android.permission.MANAGE_ONGOING_CALLS',
      'android.permission.SYSTEM_ALERT_WINDOW'
    ];

    for (const permission of permissions) {
      if (!manifest.manifest['uses-permission'].some(item => item.$['android:name'] === permission)) {
        manifest.manifest['uses-permission'].push({ $: { 'android:name': permission } });
      }
    }

    manifest.manifest.application ||= [{}];
    const application = manifest.manifest.application[0];
    application.service ||= [];
    let service = application.service.find(item => item.$['android:name'] === 'expo.modules.nzila.NzilaCallService');
    if (!service) {
      service = {
        $: {
          'android:name': 'expo.modules.nzila.NzilaCallService',
          'android:enabled': 'true',
          'android:exported': 'false'
        }
      };
      application.service.push(service);
    }
    service.$['android:foregroundServiceType'] = 'specialUse';
    service.property ||= [];
    if (!service.property.some(item => item.$['android:name'] === 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE')) {
      service.property.push({
        $: {
          'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
          'android:value': 'Monitor call state and display in-call note overlays'
        }
      });
    }

    return manifestConfig;
  });

  return config;
}

module.exports = withNzilaCall;
