import { Page, Locator } from '@playwright/test';

/**
 * Page Object Model for the Game Setup Page
 * Provides methods to interact with the game setup form
 */
export class GameSetupPage {
  readonly page: Page;

  // Locators
  readonly signInButton: Locator;
  readonly decksInput: Locator;
  readonly decksDecreaseButton: Locator;
  readonly decksIncreaseButton: Locator;
  readonly nameInput: Locator;
  readonly picker: Locator;
  readonly starter: Locator;
  readonly startButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators
    this.signInButton = page.getByTestId('setup-signin-button');
    this.decksInput = page.getByTestId('setup-decks-input');
    this.decksDecreaseButton = page.getByTestId('setup-decks-decrease-button');
    this.decksIncreaseButton = page.getByTestId('setup-decks-increase-button');
    this.nameInput = page.getByTestId('setup-picker-input');
    this.picker = page.getByTestId('setup-picker');
    this.starter = page.getByTestId('setup-starter');
    this.startButton = page.getByTestId('setup-start-button');
  }

  /**
   * Navigate to the setup page
   */
  async goto() {
    await this.page.goto('/');
  }

  /** Name of the player in a seat; tap it to select them */
  getSeat(seat: number): Locator {
    return this.page.getByTestId(`setup-seat-name-${seat}`);
  }

  /** Names in seat order */
  async getPlayers(): Promise<string[]> {
    const names = await this.page.getByTestId(/^setup-seat-name-\d+$/).locator('.truncate').allTextContents();
    return names;
  }

  /**
   * Set the number of decks
   */
  async setDecks(count: number) {
    await this.decksInput.fill(count.toString());
  }

  /**
   * Add a new player at the end by typing their name
   */
  async addPlayer(name: string) {
    await this.nameInput.fill(name);
    await this.nameInput.press('Enter');
  }

  /**
   * Remove a player by index
   */
  async removePlayer(index: number) {
    await this.getSeat(index).click();
    await this.page.getByTestId('setup-action-remove').click();
  }

  /**
   * Select the first player by index
   */
  async selectFirstPlayer(index: number) {
    // The first seat starts unless someone else is picked
    if (index === 0) return;
    await this.getSeat(index).click();
    await this.page.getByTestId('setup-action-starter').click();
  }

  /**
   * Start the game (submit the form)
   */
  async startGame() {
    await this.startButton.click();
  }

  /**
   * Setup a complete game with the given configuration
   * This is a convenience method for common setup flow
   */
  async setupGame(options: {
    decks?: number;
    players: string[];
    firstPlayerIndex?: number;
  }) {
    // Set decks if provided
    if (options.decks !== undefined) {
      await this.setDecks(options.decks);
    }

    for (const name of options.players) {
      await this.addPlayer(name);
    }

    // Select first player if provided
    if (options.firstPlayerIndex !== undefined) {
      await this.selectFirstPlayer(options.firstPlayerIndex);
    }

    // Start the game
    await this.startGame();
  }

  /**
   * Wait for navigation to game page after starting
   */
  async waitForGamePage() {
    await this.page.waitForURL(/\/game\/.+/);
  }

  /**
   * Get the current game ID from the URL
   */
  async getGameId(): Promise<string | null> {
    const url = this.page.url();
    const match = url.match(/\/game\/([^/]+)/);
    return match ? match[1] : null;
  }
}
