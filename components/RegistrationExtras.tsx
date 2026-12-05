'use client';

import { useState } from 'react';
import { createTranslator, type Locale } from '@/lib/i18n';

type LocationState =
  | { status: 'idle' }
  | { status: 'locating' }
  | { status: 'shared'; accuracy: number | null }
  | { status: 'denied' }
  | { status: 'error' };

type AlertsState = 'off' | 'requesting' | 'on' | 'denied' | 'unsupported';

const HINT = 'text-xs leading-relaxed text-ink-faint';

/**
 * Browser-only extras for registration: share the farm's coordinates and opt in
 * to notifications. Coordinates ride along in hidden fields; the server still
 * validates the range and treats them as optional.
 */
export default function RegistrationExtras({ locale }: { locale: Locale }) {
  const t = createTranslator(locale);
  const [coords, setCoords] = useState<{ lat: number; lng: number; accuracy: number | null } | null>(
    null,
  );
  const [location, setLocation] = useState<LocationState>({ status: 'idle' });
  const [alerts, setAlerts] = useState<AlertsState>('off');

  const shareLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocation({ status: 'error' });
      return;
    }

    setLocation({ status: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const accuracy = Number.isFinite(position.coords.accuracy)
          ? Math.round(position.coords.accuracy)
          : null;
        setCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
          accuracy,
        });
        setLocation({ status: 'shared', accuracy });
      },
      (error) => {
        setCoords(null);
        setLocation({ status: error.code === error.PERMISSION_DENIED ? 'denied' : 'error' });
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  };

  const toggleAlerts = async (checked: boolean) => {
    if (!checked) {
      setAlerts('off');
      return;
    }
    if (!('Notification' in window)) {
      setAlerts('unsupported');
      return;
    }

    setAlerts('requesting');
    const permission = await Notification.requestPermission();
    setAlerts(permission === 'granted' ? 'on' : 'denied');
  };

  return (
    <fieldset className="space-y-4 border-t border-line pt-6">
      <legend className="text-xs font-medium uppercase tracking-[0.18em] text-ink-soft">
        {t('Farm location and alerts (optional)')}
      </legend>

      <div className="rounded-lg border border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-ink">{t('Share your farm location')}</p>
            <p className={HINT}>
              {t(
                'Used to estimate your distance to each factory. Your browser will ask permission first, and you can skip it.',
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={shareLocation}
            disabled={location.status === 'locating'}
            className="rounded-md border border-line-strong px-4 py-2 text-sm font-medium text-ink transition hover:border-ink disabled:opacity-60"
          >
            {location.status === 'locating'
              ? t('Getting location…')
              : coords
                ? t('Update location')
                : t('Use my location')}
          </button>
        </div>

        {location.status === 'shared' && (
          <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {t('Location saved{accuracy}. It is attached when you submit this form.', {
              accuracy: location.accuracy
                ? t(' (within about {metres} m)', { metres: location.accuracy })
                : '',
            })}
          </p>
        )}
        {location.status === 'denied' && (
          <p className={`mt-2 ${HINT}`}>
            {t(
              'Location permission was blocked. You can allow it in your browser settings, or skip it.',
            )}
          </p>
        )}
        {location.status === 'error' && (
          <p className={`mt-2 ${HINT}`}>
            {t(
              'Your location could not be read. Check that location services are switched on and try again, or skip it.',
            )}
          </p>
        )}

        <input type="hidden" name="latitude" value={coords?.lat ?? ''} />
        <input type="hidden" name="longitude" value={coords?.lng ?? ''} />
        <input type="hidden" name="location_accuracy_m" value={coords?.accuracy ?? ''} />
      </div>

      <label className="flex items-start gap-2.5 text-sm text-ink-muted">
        <input
          type="checkbox"
          name="alerts_opt_in"
          checked={alerts === 'on'}
          onChange={(event) => void toggleAlerts(event.target.checked)}
          disabled={alerts === 'requesting' || alerts === 'unsupported'}
          className="mt-0.5"
        />
        <span>
          {t('Send me price and truck alerts')}
          <span className={`block ${HINT}`}>
            {alerts === 'denied'
              ? t(
                  'Notifications were blocked in this browser. You can allow them later in site settings.',
                )
              : alerts === 'unsupported'
                ? t('This browser does not support notifications.')
                : t('Your browser will ask permission before any alert is shown.')}
          </span>
        </span>
      </label>
    </fieldset>
  );
}
