import { expect, test } from '@playwright/test'

test.describe('fetch exercise', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('clicking the button displays the text returned by the API', async ({
    page,
  }) => {
    const payload = `octocat-${Date.now()}`
    // The response changes between calls. Display what fetch returns.
    await page.route('https://api.github.com/octocat', (route) =>
      route.fulfill({ status: 200, body: payload }),
    )

    await page.locator('#click-to-fetch').click()

    // Hint: put the response text in #display-here. Do not hardcode the octocat drawing.
    await expect(
      page.locator('#display-here'),
      'The element should show the text from this request',
    ).toHaveText(payload)
  })

  test('a network error shows an error message instead of crashing', async ({
    page,
  }) => {
    await page.route('https://api.github.com/octocat', (route) =>
      route.abort('failed'),
    )

    await page.locator('#click-to-fetch').click()

    // Hint: fetch can reject. Catch that and tell the user something went wrong.
    await expect(
      page.locator('#display-here'),
      'A failed request should show an error message',
    ).toContainText(/error/i)
  })
})
