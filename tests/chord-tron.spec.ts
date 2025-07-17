import { test, expect, Page } from '@playwright/test';

test.describe('Chord-Tron Application', () => {
  let page: Page;

  test.beforeEach(async ({ page: testPage }) => {
    page = testPage;
    await page.goto('http://localhost:3000');
  });

  test('should load the main page successfully', async () => {
    // Check if page loads with correct title
    await expect(page).toHaveTitle(/Chord-Tron/i);
    
    // Check for loading state or wait for content
    await page.waitForLoadState('networkidle');
  });

  test('should display main UI elements', async () => {
    // Header verification
    await expect(page.locator('h1')).toContainText('Chord-Tron');
    await expect(page.locator('text=Diatonic Chord Study System')).toBeVisible();
    await expect(page.locator('text=API-First Music Theory Engine')).toBeVisible();

    // Main sections verification
    await expect(page.locator('text=Scale Selection')).toBeVisible();
    await expect(page.locator('text=Chord Analysis')).toBeVisible();
    await expect(page.locator('text=Elevator Study System')).toBeVisible();

    // Theory section
    await expect(page.locator('text=Chord-Tron Theory')).toBeVisible();
    await expect(page.locator('text=note//skip note')).toBeVisible();
  });

  test('should display scale selector with presets', async () => {
    // Check for scale name input
    await expect(page.locator('input[placeholder="Enter scale name"]')).toBeVisible();
    
    // Check for scale presets
    await expect(page.locator('text=C Major')).toBeVisible();
    await expect(page.locator('text=C Minor')).toBeVisible();
    await expect(page.locator('text=C Dorian')).toBeVisible();
    await expect(page.locator('text=C Mixolydian')).toBeVisible();
    await expect(page.locator('text=C Lydian')).toBeVisible();
    await expect(page.locator('text=C Harmonic Minor')).toBeVisible();
    await expect(page.locator('text=C Melodic Minor')).toBeVisible();

    // Check for scale notes display
    await expect(page.locator('text=Scale Notes')).toBeVisible();
    
    // Check for available notes to add
    const availableNotes = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
    for (const note of availableNotes) {
      await expect(page.locator(`button:has-text("${note}")`)).toBeVisible();
    }
  });

  test('should test scale selector functionality', async () => {
    // Wait for initial scale processing
    await page.waitForTimeout(1000);

    // Check initial state (should default to C Major)
    await expect(page.locator('text=Notes: C, D, E, F, G, A, B')).toBeVisible();
    await expect(page.locator('text=Length: 7 notes')).toBeVisible();

    // Test selecting a different preset
    await page.locator('button:has-text("C Minor")').click();
    
    // Wait for scale processing
    await page.waitForTimeout(1000);
    
    // Check that scale changed
    await expect(page.locator('text=Notes: C, D, Eb, F, G, Ab, Bb')).toBeVisible();

    // Test another preset
    await page.locator('button:has-text("C Dorian")').click();
    await page.waitForTimeout(1000);
    await expect(page.locator('text=Notes: C, D, Eb, F, G, A, Bb')).toBeVisible();
  });

  test('should display degree selector when scale is loaded', async () => {
    // Wait for scale to be processed
    await page.waitForTimeout(2000);
    
    // Check for degree selector
    await expect(page.locator('text=Starting Degree')).toBeVisible();
    
    // The degree selector should show options for each scale degree
    // Check if select element is present
    await expect(page.locator('select, [role="combobox"]')).toBeVisible();
  });

  test('should test degree selector functionality', async () => {
    // Wait for scale processing
    await page.waitForTimeout(2000);
    
    // Find and interact with degree selector
    const degreeSelector = page.locator('select, [role="combobox"]').first();
    await expect(degreeSelector).toBeVisible();
    
    // Test selecting different degrees (if options are available)
    // Note: This depends on the actual implementation of the select component
    await degreeSelector.click();
    await page.waitForTimeout(500);
  });

  test('should monitor API calls and responses', async () => {
    let apiCalls = {
      scales: [],
      chords: [],
      voicings: []
    };

    // Intercept API calls
    await page.route('**/api/scales/process', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      apiCalls.scales.push({ request: route.request().postDataJSON(), response: data });
      route.fulfill({ response });
    });

    await page.route('**/api/chords/generate', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      apiCalls.chords.push({ request: route.request().postDataJSON(), response: data });
      route.fulfill({ response });
    });

    await page.route('**/api/voicings/elevator', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      apiCalls.voicings.push({ request: route.request().postDataJSON(), response: data });
      route.fulfill({ response });
    });

    // Reload page to trigger API calls
    await page.reload();
    await page.waitForTimeout(3000);

    // Click on a different scale to trigger more API calls
    await page.locator('button:has-text("C Minor")').click();
    await page.waitForTimeout(2000);

    // Verify API calls were made
    expect(apiCalls.scales.length).toBeGreaterThan(0);
    expect(apiCalls.chords.length).toBeGreaterThan(0);

    // Check API response structure
    if (apiCalls.scales.length > 0) {
      const scaleCall = apiCalls.scales[0];
      expect(scaleCall.request).toHaveProperty('notes');
      expect(scaleCall.response).toHaveProperty('success');
    }

    if (apiCalls.chords.length > 0) {
      const chordCall = apiCalls.chords[0];
      expect(chordCall.request).toHaveProperty('scale');
      expect(chordCall.request).toHaveProperty('startingDegree');
      expect(chordCall.response).toHaveProperty('success');
    }

    console.log('API Calls Summary:');
    console.log(`Scale API calls: ${apiCalls.scales.length}`);
    console.log(`Chord API calls: ${apiCalls.chords.length}`);
    console.log(`Voicing API calls: ${apiCalls.voicings.length}`);
  });

  test('should check for JavaScript errors in console', async () => {
    const consoleErrors = [];
    const consoleWarnings = [];

    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(message.text());
      } else if (message.type() === 'warning') {
        consoleWarnings.push(message.text());
      }
    });

    // Perform various interactions that might trigger errors
    await page.reload();
    await page.waitForTimeout(2000);

    // Click through different presets
    const presets = ['C Major', 'C Minor', 'C Dorian', 'C Mixolydian'];
    for (const preset of presets) {
      await page.locator(`button:has-text("${preset}")`).click();
      await page.waitForTimeout(1000);
    }

    // Try to add and remove notes
    await page.locator('button:has-text("C")').first().click();
    await page.waitForTimeout(500);

    // Report any console errors
    if (consoleErrors.length > 0) {
      console.log('Console Errors Found:');
      consoleErrors.forEach((error, index) => {
        console.log(`${index + 1}. ${error}`);
      });
    }

    if (consoleWarnings.length > 0) {
      console.log('Console Warnings Found:');
      consoleWarnings.forEach((warning, index) => {
        console.log(`${index + 1}. ${warning}`);
      });
    }

    // Fail test if critical errors are found
    const criticalErrors = consoleErrors.filter(error => 
      !error.includes('404') && 
      !error.includes('favicon') &&
      !error.includes('chunk') &&
      !error.toLowerCase().includes('warning')
    );

    expect(criticalErrors.length).toBe(0);
  });

  test('should test elevator study system visibility', async () => {
    // Wait for page to load
    await page.waitForTimeout(2000);
    
    // Check for elevator system elements
    await expect(page.locator('text=Elevator Study System')).toBeVisible();
    
    // The elevator system should be present but might be disabled initially
    // Check for level indicators or controls
    await expect(page.locator('text=Level')).toBeVisible();
  });

  test('should test chord analysis section', async () => {
    // Wait for chord generation
    await page.waitForTimeout(3000);
    
    // Check for chord analysis section
    await expect(page.locator('text=Chord Analysis')).toBeVisible();
    
    // There should be some chord display content
    // This will depend on the ChordDisplay component implementation
  });

  test('should test manual note addition and removal', async () => {
    // Wait for initial load
    await page.waitForTimeout(2000);
    
    // Try to remove a note (click on badge)
    const noteBadges = page.locator('[class*="badge"]');
    const firstBadge = noteBadges.first();
    if (await firstBadge.isVisible()) {
      await firstBadge.click();
      await page.waitForTimeout(1000);
    }
    
    // Try to add a note back
    await page.locator('button:has-text("C")').first().click();
    await page.waitForTimeout(1000);
  });

  test('should test responsive design elements', async () => {
    // Test desktop view
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(page.locator('main')).toBeVisible();
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('main')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('main')).toBeVisible();
    
    // Reset to desktop
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test('should verify theory documentation is present', async () => {
    // Check for theory section content
    await expect(page.locator('text=Chord-Tron Theory')).toBeVisible();
    await expect(page.locator('text=note//skip note')).toBeVisible();
    await expect(page.locator('text=Shell extractions')).toBeVisible();
    await expect(page.locator('text=Elevator Levels')).toBeVisible();
    
    // Check for key principles
    await expect(page.locator('text=Key Principles')).toBeVisible();
    await expect(page.locator('text=Structural positions')).toBeVisible();
  });
});