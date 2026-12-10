import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { NetworkService } from '../../services/network.service';
import { errorMessage } from '../../utils/errors';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  standalone: false,
})
export class LoginPage {
  private auth = inject(AuthService);
  network = inject(NetworkService);

  mode = signal<Mode>('login');
  busy = signal(false);
  error = signal<string | null>(null);
  info = signal<string | null>(null);

  email = '';
  password = '';
  username = '';

  setMode(mode: Mode): void {
    this.mode.set(mode);
    this.error.set(null);
    this.info.set(null);
  }

  async submit(): Promise<void> {
    this.error.set(null);
    this.info.set(null);

    const problem = this.validate();
    if (problem) {
      this.error.set(problem);
      return;
    }
    if (!this.network.connected()) {
      this.error.set('Zum Anmelden brauchst du Internet.');
      return;
    }

    this.busy.set(true);
    try {
      if (this.mode() === 'login') {
        await this.auth.signIn(this.email, this.password);
      } else {
        const loggedIn = await this.auth.signUp(this.email, this.password, this.username);
        if (!loggedIn) {
          this.info.set('Fast geschafft! Bestätige deine E-Mail-Adresse und melde dich dann an.');
          this.setModeKeepInfo('login');
        }
      }
      // the app component switches to the tabs as soon as the user is logged in
      this.password = '';
    } catch (err) {
      console.warn('auth failed', err);
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  private setModeKeepInfo(mode: Mode): void {
    this.mode.set(mode);
    this.error.set(null);
  }

  private validate(): string | null {
    if (this.mode() === 'register') {
      const name = this.username.trim();
      if (name.length < 2 || name.length > 24) return 'Der Benutzername muss 2 bis 24 Zeichen lang sein.';
    }
    if (!/^\S+@\S+\.\S+$/.test(this.email.trim())) return 'Bitte gib eine gültige E-Mail-Adresse ein.';
    if (this.password.length < 6) return 'Das Passwort muss mindestens 6 Zeichen lang sein.';
    return null;
  }
}
