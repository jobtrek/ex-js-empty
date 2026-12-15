// @ts-check
import { expect, test } from '@playwright/test'

test.describe('Events exercises', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('Alert dialog is fired ?', async ({ page }) => {
    const dialogPromise = page.waitForEvent('dialog', (dialog) => {
      dialog.dismiss()
      return true
    })
    await page.locator('#click-me').click()
    await dialogPromise
  })

  test('React to a click event', async ({ page }) => {
    const dialogPromise = page.waitForEvent('dialog', async (dialog) => {
      await expect(dialog.type()).toContain('alert')
      await expect(dialog.message()).toBe('Button clicked')
      await dialog.accept().catch(() => {})
      return true
    })
    await page.locator('#click-me').click()
    await dialogPromise
  })

  test.describe('addEventToDomOnClick', () => {
    test('clicking the button inserts a visible "clicked" element after it', async ({
      page,
    }) => {
      page.on('dialog', (dialog) => dialog.dismiss())
      await page.locator('#click-me').click()

      // Hint: the new element must be visible. Setting display:none still fails.
      const clickedEl = page.getByText('clicked', { exact: true })
      await expect(
        clickedEl,
        'One visible "clicked" element is missing',
      ).toHaveCount(1)
      await expect(clickedEl).toBeVisible()
    })

    test('the "clicked" element is placed right after the button', async ({
      page,
    }) => {
      page.on('dialog', (dialog) => dialog.dismiss())
      await page.locator('#click-me').click()

      const sibling = page.locator('#click-me + div')
      await expect(sibling).toHaveText('clicked')
    })

    test('clicking the button multiple times creates multiple "clicked" elements', async ({
      page,
    }) => {
      page.on('dialog', (dialog) => dialog.dismiss())

      await page.locator('#click-me').click()
      await page.locator('#click-me').click()
      await page.locator('#click-me').click()

      await expect(page.getByText('clicked', { exact: true })).toHaveCount(3)
    })
  })

  test.describe('displayInputContentInAlertOnEnterKey', () => {
    test('pressing Enter triggers an alert with the input value', async ({
      page,
    }) => {
      const typed = `typed-${Date.now()}`
      const input = page.getByLabel('Input write-some-text')
      await input.fill(typed)

      const dialogPromise = page.waitForEvent('dialog', async (dialog) => {
        // Hint: the alert text is the current input value, not a fixed word.
        expect(
          dialog.message(),
          'The alert should contain exactly what was typed',
        ).toBe(typed)
        await dialog.dismiss()
        return true
      })
      await input.press('Enter')
      await dialogPromise
    })
  })

  test.describe('addElementsInListOnEnterKey', () => {
    test('pressing Enter adds the text as a <li> in the #list', async ({
      page,
    }) => {
      const input = page.getByLabel('Add text to list :')
      await input.fill('Bonjour in list')
      await input.press('Enter')

      await expect(
        page.locator('#list > li').getByText('Bonjour in list'),
      ).toHaveCount(1)
    })

    test('input is cleared after the item is added', async ({ page }) => {
      const input = page.getByLabel('Add text to list :')
      await input.fill('Some text')
      await input.press('Enter')

      await expect(input).toHaveValue('')
    })

    test('blurring the field also adds the text to the list', async ({
      page,
    }) => {
      const input = page.getByLabel('Add text to list :')
      await input.fill('Added on blur')
      // Click away to blur the input and trigger change event
      await page.getByText('React to change events').click()

      await expect(
        page.locator('#list').getByText('Added on blur'),
      ).toHaveCount(1)
      await expect(input).toHaveValue('')
    })

    test('empty input does not add an item to the list', async ({ page }) => {
      const input = page.getByLabel('Add text to list :')

      // First add one item so we have a baseline
      await input.fill('first item')
      await input.press('Enter')
      await expect(page.locator('#list > li')).toHaveCount(1)

      // Try to add an empty item
      await input.fill('')
      await input.press('Enter')

      // Still only one item in the list
      await expect(page.locator('#list > li')).toHaveCount(1)
    })

    test('multiple items can be added sequentially', async ({ page }) => {
      const input = page.getByLabel('Add text to list :')

      await input.fill('Item A')
      await input.press('Enter')
      await input.fill('Item B')
      await input.press('Enter')
      await input.fill('Item C')
      await input.press('Enter')

      const items = page.locator('#list > li')
      await expect(items).toHaveCount(3)
      await expect(items.nth(0)).toHaveText('Item A')
      await expect(items.nth(1)).toHaveText('Item B')
      await expect(items.nth(2)).toHaveText('Item C')
    })
  })

  test.describe('removeElementsFromListWhenClicked', () => {
    test('clicking a list item removes it from the list', async ({ page }) => {
      const input = page.getByLabel('Add text to list :')
      await input.fill('item to remove')
      await input.press('Enter')

      const item = page.locator('#list').getByText('item to remove')
      await expect(item).toHaveCount(1)

      await item.click()
      await expect(item).toHaveCount(0)
    })

    test('removing one item does not affect other items', async ({ page }) => {
      const input = page.getByLabel('Add text to list :')

      await input.fill('keep me')
      await input.press('Enter')
      await input.fill('delete me')
      await input.press('Enter')

      await expect(page.locator('#list > li')).toHaveCount(2)

      await page.locator('#list').getByText('delete me').click()

      await expect(page.locator('#list > li')).toHaveCount(1)
      await expect(page.locator('#list').getByText('keep me')).toHaveCount(1)
    })
  })

  test.describe('mouseMovements', () => {
    test('displays mouse coordinates in #mouse-coordinates', async ({
      page,
    }) => {
      const coords = page.locator('#mouse-coordinates')

      await page.mouse.move(200, 200)
      await expect(coords).toHaveText('x: 200, y: 200')
    })

    test('coordinates update when the mouse moves to a new position', async ({
      page,
    }) => {
      const coords = page.locator('#mouse-coordinates')
      const first = { x: 173, y: 241 }
      const second = { x: 419, y: 88 }

      await page.mouse.move(first.x, first.y)
      // Hint: read pageX and pageY from the event. A fixed string will not match.
      await expect(
        coords,
        'The text should follow the first mouse position',
      ).toHaveText(`x: ${first.x}, y: ${first.y}`)

      await page.mouse.move(second.x, second.y)
      await expect(
        coords,
        'The text should update when the mouse moves again',
      ).toHaveText(`x: ${second.x}, y: ${second.y}`)
    })
  })

  test.describe('hoverFocusAndBlur', () => {
    const defaultBorderColor = 'rgb(100, 149, 237)'
    // Not the texts from index.html. A solution that writes those strings back
    // on mouseout will fail: the originals have to be saved when hover starts.
    const seededLabels = [
      `First label ${Date.now()}`,
      `Second label ${Date.now()}`,
    ]

    test.beforeEach(async ({ page }) => {
      await page.locator('#focus-me').evaluate((input, texts) => {
        for (const [index, label] of [...input.labels].entries()) {
          label.textContent = texts[index]
          // Keep the input still when hover text changes the label's length.
          label.style.display = 'inline-block'
          label.style.width = '300px'
        }
      }, seededLabels)
    })

    test('hovering the input changes all labels to "Yes, you hover me !"', async ({
      page,
    }) => {
      // Hint: both labels of #focus-me change, not only the first one.
      await page.locator('#focus-me').hover()
      await expect(
        page.getByText('Yes, you hover me !', { exact: true }),
        'Both labels should show the hover text',
      ).toHaveCount(2)
      await expect(page.getByText(seededLabels[0])).toHaveCount(0)
    })

    test('moving the mouse away restores the labels captured at hover time', async ({
      page,
    }) => {
      const input = page.locator('#focus-me')
      const labels = input.locator('xpath=../label')

      await test.step('the page starts with the labels that were already there', async () => {
        await expect(labels).toHaveText(seededLabels)
      })

      await test.step('hover replaces every label', async () => {
        await input.hover()
        await expect(labels).toHaveText([
          'Yes, you hover me !',
          'Yes, you hover me !',
        ])
      })

      await test.step('leaving the input puts each saved label back, in order', async () => {
        // Hint: the restored text is whatever was in the label before hover,
        // not a string copied from the HTML file.
        await page.mouse.move(0, 0)
        const restored = await labels.allTextContents()
        expect(
          restored,
          'Each label should get back the text it had before hover. Save those texts when hover starts.',
        ).toEqual(seededLabels)
      })

      await test.step('another hover cycle remembers the current labels', async () => {
        const updatedLabels = seededLabels.map((text) => `Updated ${text}`)
        await labels.evaluateAll((elements, texts) => {
          elements.forEach((label, index) => {
            label.textContent = texts[index]
          })
        }, updatedLabels)
        await input.hover()
        await expect(labels).toHaveText([
          'Yes, you hover me !',
          'Yes, you hover me !',
        ])
        await page.mouse.move(0, 0)
        await expect(
          labels,
          'Restore the labels from this hover cycle, not an earlier one',
        ).toHaveText(updatedLabels)
      })
    })

    test('focusing the input changes its border color from the default', async ({
      page,
    }) => {
      const input = page.locator('#focus-me')
      await expect(input).toHaveCSS('border-color', defaultBorderColor)

      await input.focus()
      await expect(input).not.toHaveCSS('border-color', defaultBorderColor)
    })

    test('blurring the input resets its border color back to the default', async ({
      page,
    }) => {
      const input = page.locator('#focus-me')

      await input.focus()
      await expect(input).not.toHaveCSS('border-color', defaultBorderColor)

      // Blur by focusing another element
      await page.getByLabel('Add text to list :').focus()
      await expect(input).toHaveCSS('border-color', defaultBorderColor)
    })

    test('focusing a second time uses a different random color than the first', async ({
      page,
    }) => {
      const input = page.locator('#focus-me')

      // First focus - capture the color
      await input.focus()
      const firstColor = await input.evaluate(
        (el) => getComputedStyle(el).borderColor,
      )
      expect(firstColor).not.toBe(defaultBorderColor)

      // Blur
      await page.getByLabel('Add text to list :').focus()
      await expect(input).toHaveCSS('border-color', defaultBorderColor)

      // Second focus - should be a different color
      await input.focus()
      await expect(input).not.toHaveCSS('border-color', defaultBorderColor)
      await expect(input).not.toHaveCSS('border-color', firstColor)
    })
  })

  test.describe('changesOnInputEvents', () => {
    test('typing in the input changes the default border color (visible after blur)', async ({
      page,
    }) => {
      const defaultBorderColor = 'rgb(100, 149, 237)'
      const input = page.locator('#focus-me')

      await test.step('focus and type a character', async () => {
        await input.focus()
        await input.pressSequentially('A')
      })

      await test.step('blur — border should be the new default, not the original', async () => {
        await page.getByLabel('Add text to list :').focus()
        await expect(input).not.toHaveCSS('border-color', defaultBorderColor)
      })
    })

    test('label text color is set to the new default border color', async ({
      page,
    }) => {
      const input = page.locator('#focus-me')
      const labels = input.locator('xpath=../label')

      await test.step('focus and type to trigger input event', async () => {
        await input.focus()
        await input.pressSequentially('B')
      })

      await test.step('blur to apply the new default border color', async () => {
        await page.getByLabel('Add text to list :').focus()
      })

      await test.step('verify every label text color matches the new border color', async () => {
        const newBorderColor = await input.evaluate(
          (el) => getComputedStyle(el).borderColor,
        )
        // Hint: both labels of this input change, and the color is the one
        // restored on blur, not the temporary focus color.
        await expect(labels).toHaveCount(2)
        await expect(
          labels.nth(0),
          'First label color does not match the new default border',
        ).toHaveCSS('color', newBorderColor)
        await expect(
          labels.nth(1),
          'Second label color does not match the new default border',
        ).toHaveCSS('color', newBorderColor)
      })
    })
  })
})
