import { Page, Locator } from '@playwright/test';

export class AdminPage {
  readonly page: Page;

  // Left side menu
  readonly adminTab: Locator;

  // System Users list page
  readonly addButton: Locator;
  readonly recordsCount: Locator;
  readonly searchUsernameInput: Locator;
  readonly searchButton: Locator;
  readonly resetButton: Locator;
  readonly tableRows: Locator;
  readonly deleteIconButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly successToast: Locator;

  // Add/Edit User form
  readonly userRoleDropdown: Locator;
  readonly statusDropdown: Locator;
  readonly employeeNameInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Sidebar — XPath: find <a> whose visible text is "Admin"
    this.adminTab = page.locator('//a[contains(@class,"oxd-main-menu-item") and .//span[text()="Admin"]]');

    // List page — short, stable XPaths
    this.addButton = page.locator('//button[normalize-space()="Add"]');
    this.recordsCount = page.locator('//div[contains(@class,"orangehrm-horizontal-padding")]//span');
    this.searchUsernameInput = page.locator(
      '//label[text()="Username"]/ancestor::div[contains(@class,"oxd-input-group")]//input'
    );
    this.searchButton = page.locator('//button[normalize-space()="Search"]');
    this.resetButton = page.locator('//button[normalize-space()="Reset"]');
    this.tableRows = page.locator('//div[contains(@class,"oxd-table-body")]//div[contains(@class,"oxd-table-row")]');
    this.deleteIconButton = page.locator('//div[contains(@class,"oxd-table-body")]//i[contains(@class,"bi-trash")]');
    this.confirmDeleteButton = page.locator('//button[normalize-space()="Yes, Delete"]');
    this.successToast = page.locator('//div[contains(@class,"oxd-toast--success")]');

    // Form — XPath scoped from <label> up to its input-group ancestor, then down to the input
    this.userRoleDropdown = page.locator(
      '//label[text()="User Role"]/ancestor::div[contains(@class,"oxd-input-group")]//div[contains(@class,"oxd-select-text--active")]'
    );
    this.statusDropdown = page.locator(
      '//label[text()="Status"]/ancestor::div[contains(@class,"oxd-input-group")]//div[contains(@class,"oxd-select-text--active")]'
    );
    this.employeeNameInput = page.locator('//input[@placeholder="Type for hints..."]');
    this.usernameInput = page.locator(
      '//label[text()="Username"]/ancestor::div[contains(@class,"oxd-input-group")]//input'
    );
    this.passwordInput = page.locator(
      '//label[text()="Password"]/ancestor::div[contains(@class,"oxd-input-group")]//input[@type="password"]'
    );
    this.confirmPasswordInput = page.locator(
      '//label[text()="Confirm Password"]/ancestor::div[contains(@class,"oxd-input-group")]//input[@type="password"]'
    );
    this.saveButton = page.locator('//button[normalize-space()="Save"]');
  }

  // ── Navigation ──────────────────────────────────────────────

  async navigateToAdmin(): Promise<void> {
    await this.adminTab.click();
    await this.page.waitForURL(/\/admin\/viewSystemUsers/);
    await this.recordsCount.waitFor({ state: 'visible' });
  }

  // ── Records count ───────────────────────────────────────────

  async getRecordsCount(): Promise<number> {
    await this.recordsCount.waitFor({ state: 'visible' });
    const text = await this.recordsCount.textContent();
    const match = text?.match(/\((\d+)\)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  // ── Add user flow ───────────────────────────────────────────

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.page.waitForURL(/\/admin\/saveSystemUser/);
  }

  async selectDropdownOption(dropdown: Locator, optionText: string): Promise<void> {
    await dropdown.click();
    const option = this.page.locator(`//div[@role="option"]//span[text()="${optionText}"]`);
    await option.click();
  }

  async fillNewUserForm(
    userRole: string,
    status: string,
    employeeNameHint: string,
    username: string,
    password: string
  ): Promise<void> {
    await this.selectDropdownOption(this.userRoleDropdown, userRole);
    await this.selectDropdownOption(this.statusDropdown, status);

    // Type a partial employee name hint and pick the first autocomplete suggestion
    await this.employeeNameInput.clear();
    await this.employeeNameInput.pressSequentially(employeeNameHint, { delay: 100 });
    // Wait for the autocomplete API to return results
    await this.page.waitForResponse(
      resp => resp.url().includes('/api/v2/pim/employees') && resp.status() === 200
    );
    const autocompleteOption = this.page.locator('//div[contains(@class,"oxd-autocomplete-option")]').first();
    await autocompleteOption.waitFor({ state: 'visible', timeout: 10000 });
    await autocompleteOption.click();
    // Brief wait to ensure the selected value is committed to the field
    await this.page.waitForTimeout(500);

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
  }

  async clickSave(): Promise<void> {
    await this.saveButton.click();
    // Wait for success toast to confirm the save went through
    await this.successToast.waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForURL(/\/admin\/viewSystemUsers/, { timeout: 30000 });
    await this.recordsCount.waitFor({ state: 'visible' });
  }

  // ── Search ──────────────────────────────────────────────────

  async searchByUsername(username: string): Promise<void> {
    await this.searchUsernameInput.clear();
    await this.searchUsernameInput.fill(username);
    await this.searchButton.click();
    await this.page.waitForResponse(resp =>
      resp.url().includes('/api/v2/admin/users') && resp.status() === 200
    );
    await this.recordsCount.waitFor({ state: 'visible' });
  }

  async resetSearch(): Promise<void> {
    await this.resetButton.click();
    await this.page.waitForResponse(resp =>
      resp.url().includes('/api/v2/admin/users') && resp.status() === 200
    );
    await this.recordsCount.waitFor({ state: 'visible' });
  }

  // ── Delete ──────────────────────────────────────────────────

  async deleteFirstUserInTable(): Promise<void> {
    await this.deleteIconButton.first().click();
    await this.confirmDeleteButton.waitFor({ state: 'visible' });
    await this.confirmDeleteButton.click();
    await this.successToast.waitFor({ state: 'visible', timeout: 15000 });
  }
}
