import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import loginData from '../../test-data/login-data.json';

test.describe('OrangeHRM Login Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate();
  });

  test('should login successfully with valid credentials', async ({ page }) => {
    const { username, password } = loginData.validUser;

    await loginPage.login(username, password);

    // Assertions in test file, not in page object
    await expect(loginPage.dashboardHeader).toBeVisible();
    await expect(loginPage.dashboardHeader).toHaveText('Dashboard');
    await expect(page).toHaveURL(/dashboard/);
  });

  test('should show error message with invalid credentials', async ({ page }) => {
    const { username, password } = loginData.invalidUser;

    await loginPage.login(username, password);

    // Assertions in test file, not in page object
    await expect(loginPage.errorMessage).toBeVisible();
    const errorMessage = await loginPage.getErrorMessageText();
    expect(errorMessage).toContain('Invalid credentials');
  });
});
