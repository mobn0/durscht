// error with a text that can be shown to the user as it is
export class UserError extends Error {}

export function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  const e = err as { name?: string; message?: string } | null;
  if (e?.name === 'AuthRetryableFetchError') return true;
  return /fetch|network|load failed/i.test(e?.message ?? '');
}

// turns supabase / postgres errors into german messages
export function errorMessage(err: unknown): string {
  if (err instanceof UserError) return err.message;
  if (isNetworkError(err)) return 'Keine Verbindung zum Server.';

  switch ((err as { code?: string } | null)?.code) {
    case 'invalid_credentials':
      return 'E-Mail oder Passwort ist falsch.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Mit dieser E-Mail gibt es schon ein Konto.';
    case 'weak_password':
      return 'Das Passwort ist zu schwach (mindestens 6 Zeichen).';
    case 'email_not_confirmed':
      return 'Bitte bestätige zuerst deine E-Mail-Adresse.';
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Diese E-Mail-Adresse ist ungültig.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Zu viele Versuche, warte kurz und probier es nochmal.';
    case 'signup_disabled':
      return 'Registrieren ist im Moment nicht möglich.';
    case '23505':
      return 'Dieser Benutzername ist schon vergeben.';
    case '23514':
      return 'Der Benutzername muss 2 bis 24 Zeichen lang sein.';
  }
  return 'Etwas ist schiefgelaufen. Probier es nochmal.';
}
