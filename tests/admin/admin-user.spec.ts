import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AdminPage } from '../../pages/AdminPage';
import { generateUniqueUsername } from '../../utils/data-helpers';
import testData from '../../test-data/testData.json';

test.describe('Admin - Add and Delete User', () => {
  let loginPage: LoginPage;
  let adminPage: AdminPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    adminPage = new AdminPage(page);
  });

  test('should add a new user and then delete it', async ({ page }) => {
    const { username, password } = testData.loginData;
    const newUser = testData.newUser;

    // Generate a unique username per run to avoid collisions
    const dynamicUsername = generateUniqueUsername();

    // 1 - Navigate to login page (URL read from .env)
    await loginPage.navigate();

    // 2 & 3 - Enter "Admin" as username and "admin123" as password
    // 4 - Click on the login button
    await loginPage.login(username, password);
    await expect(loginPage.dashboardHeader).toBeVisible();
    await expect(loginPage.dashboardHeader).toHaveText('Dashboard');

    // 5 - Click on Admin tab on the left side menu
    await adminPage.navigateToAdmin();

    // 6 - Get the number of records found
    const initialCount = await adminPage.getRecordsCount();
    console.log(`Initial records count: ${initialCount}`);

    // 7 - Click on add button
    await adminPage.clickAdd();

    // 8 - Fill the required data (dynamic username generated at runtime)
    await adminPage.fillNewUserForm(
      newUser.userRole,
      newUser.status,
      newUser.employeeNameHint,
      dynamicUsername,
      newUser.password
    );

    // 9 - Click on save button
    await adminPage.clickSave();

    // 10 - Verify that the number of records increased by 1
    const afterAddCount = await adminPage.getRecordsCount();
    console.log(`Records count after adding user: ${afterAddCount}`);
    expect(afterAddCount).toBe(initialCount + 1);

    // 11 - Search with the username for the new user
    await adminPage.searchByUsername(dynamicUsername);
    const searchCount = await adminPage.getRecordsCount();
    expect(searchCount).toBe(1);

    // 12 - Delete the new user
    await adminPage.deleteFirstUserInTable();

    // 13 - Verify that the number of records decreased by 1
    // Reset search to see full list and confirm total count
    await adminPage.resetSearch();
    const finalCount = await adminPage.getRecordsCount();
    console.log(`Final records count: ${finalCount}`);
    expect(finalCount).toBe(initialCount);
  });
});
