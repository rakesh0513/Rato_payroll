import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <main class="login-shell">
      <section class="brand-panel" aria-label="Rato Payroll introduction">
        <div class="brand-content">
          <a class="brand" href="/" aria-label="Rato Payroll home">
            <span class="brand-mark">R</span>
            <span>rato<span class="brand-light">payroll</span></span>
          </a>

          <div class="hero-copy">
            <span class="eyebrow">PAYROLL, MADE SIMPLE</span>
            <h1>People first.<br /><span>Payroll simplified.</span></h1>
            <p>One place to manage your people, payroll and compliance across every location.</p>
          </div>

          <div class="feature-list">
            <div class="feature">
              <span class="feature-icon">✓</span>
              <span>Multi-country payroll management</span>
            </div>
            <div class="feature">
              <span class="feature-icon">✓</span>
              <span>Clear, reliable payroll workflows</span>
            </div>
            <div class="feature">
              <span class="feature-icon">✓</span>
              <span>Your workforce, all in one place</span>
            </div>
          </div>
        </div>
        <div class="panel-footer">
          <span>INDIA</span><i></i><span>UAE</span><i></i><span>SINGAPORE</span>
          <span class="footer-note">© 2026 Rato Payroll</span>
        </div>
      </section>

      <section class="form-panel">
        <div class="mobile-brand">
          <span class="brand-mark">R</span>
          <span>rato<span class="brand-light">payroll</span></span>
        </div>

        <div class="login-card">
          <div class="welcome-tag">WELCOME BACK</div>
          <h2>Sign in to your account</h2>
          <p class="subtitle">Enter your details to access your payroll workspace.</p>

          <form (submit)="signIn($event)">
            <label for="email">Work email</label>
            <div class="input-wrap">
              <span class="input-icon" aria-hidden="true">✉</span>
              <input id="email" name="email" type="email" placeholder="name@company.com"
                autocomplete="username" required />
            </div>

            <div class="password-heading">
              <label for="password">Password</label>
              <button class="text-button" type="button" (click)="togglePassword()">
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
            <div class="input-wrap">
              <span class="input-icon lock-icon" aria-hidden="true">▣</span>
              <input id="password" name="password" [type]="showPassword ? 'text' : 'password'"
                placeholder="Enter your password" autocomplete="current-password" required />
            </div>

            <div class="form-options">
              <label class="remember">
                <input type="checkbox" name="remember" />
                <span>Remember me</span>
              </label>
              <button type="button" class="text-button" (click)="showNotice('Password recovery will be available when authentication is connected.')">
                Forgot password?
              </button>
            </div>

            <button class="submit-button" type="submit">
              Sign in <span aria-hidden="true">→</span>
            </button>
            <p class="notice" role="status" [hidden]="!notice">{{ notice }}</p>
          </form>

          <div class="secure-note">
            <span aria-hidden="true">◇</span>
            Secure access to your payroll workspace
          </div>
        </div>
        <p class="help-text">Need access? Contact your workspace administrator.</p>
      </section>
    </main>
  `
})
export class App {
  showPassword = false;
  notice = '';

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  showNotice(message: string): void {
    this.notice = message;
  }

  signIn(event: Event): void {
    event.preventDefault();
    this.notice = 'Login interface is ready. Authentication is not connected yet.';
  }
}

bootstrapApplication(App).catch((error) => console.error(error));
