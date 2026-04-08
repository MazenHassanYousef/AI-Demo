import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly dashboardHeader: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('//input[@name="username"]');
    this.passwordInput = page.locator('//input[@name="password"]');
    this.loginButton = page.locator('//button[@type="submit"]');
    this.errorMessage = page.locator('//div[contains(@class,"oxd-alert")]//p');
    this.dashboardHeader = page.locator('//h6[text()="Dashboard"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto(process.env.LOGIN_URL!);
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  async getDashboardHeaderText(): Promise<string> {
    return await this.dashboardHeader.textContent() || '';
  }

  async getErrorMessageText(): Promise<string> {
    return await this.errorMessage.textContent() || '';
  }

  async isDashboardVisible(): Promise<boolean> {
    return await this.dashboardHeader.isVisible();
  }
}
