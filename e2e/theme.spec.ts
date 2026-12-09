import { type Locator, type Page, expect, test } from '@playwright/test';

import { addContact, chatItem, isPhone, message, messageMenu, newUserPage, openChat, openMessageMenu, openSettings, sendMessage, signUp } from './helpers';

// Стани полів і чекбоксів з артборду Components живуть у global.css, тож jsdom їх не бачить — перевіряємо в браузері
const ACCENT = 'rgb(11, 122, 117)';
const MUTED = 'rgb(90, 107, 104)';
const DANGER = 'rgb(194, 55, 44)';
const DANGER_RING = 'rgba(194, 55, 44, 0.18)';

const style = (locator: Locator, property: string) => locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);

test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
});

test('the password field gets the focus ring and keeps the accent border under the cursor', async ({ page }) => {
    test.skip(isPhone(), 'hover is a desktop state');
    await page.goto('/login');

    const field = page.locator('.mantine-PasswordInput-root .mantine-Input-input');

    await page.getByLabel('Password', { exact: true }).focus();
    await field.hover();

    await expect.poll(async () => style(field, 'box-shadow')).toContain('3px');
    await expect.poll(async () => style(field, 'border-top-color')).toBe(ACCENT);
});

test('an unchecked checkbox is a 2px muted ring', async ({ page, browser }) => {
    test.skip(isPhone(), 'same CSS on both projects');
    const other = await newUserPage(browser);
    const otherEmail = await signUp(other, 'Marko');

    await signUp(page, 'Olena');
    await addContact(page, otherEmail);
    await page.getByRole('button', { name: 'Chat settings' }).click();
    await page.getByRole('menuitem', { name: 'Clear history' }).click();

    const checkbox = page.getByRole('checkbox');

    await expect(checkbox).not.toBeChecked();
    expect(await style(checkbox, 'border-top-width')).toBe('2px');
    expect(await style(checkbox, 'border-top-color')).toBe(MUTED);
});

// Варіант A «Solid outgoing bubbles» і «Tabs under search» (канвас, грудень 2026): тло розмови без крапок,
// вихідна бульбашка — суцільний акцент з білим текстом і світлим часом, відкритий чат у списку — світле тло,
// заголовки розділів налаштувань — 14 / 600 muted звичайними літерами, поточна вкладка десктопа — лінія акценту
test('variant A: solid outgoing bubbles, plain background, a light open chat and quiet section headings', async ({ page, browser }) => {
    const other = await newUserPage(browser);
    const otherEmail = await signUp(other, 'Marko');

    await signUp(page, 'Olena');
    await addContact(page, otherEmail);
    await sendMessage(page, 'Solid bubble');

    const wallpaper = page.getByRole('main');

    expect(await style(wallpaper, 'background-color')).toBe('rgb(225, 232, 229)');
    expect(await style(wallpaper, 'background-image')).toBe('none');

    const bubble = message(page, 'Solid bubble');

    expect(await style(bubble, 'background-color')).toBe(ACCENT);
    expect(await style(bubble, 'color')).toBe('rgb(255, 255, 255)');
    expect(await style(bubble.getByText(/^\d\d:\d\d$/), 'color')).toBe('rgb(230, 246, 243)');

    // Прочитана галочка у своїй бульбашці — біла
    await openChat(other, 'Olena');
    await expect(bubble.getByRole('img', { name: 'Read' })).toBeVisible();
    expect(await style(bubble.getByRole('img', { name: 'Read' }), 'color')).toBe('rgb(255, 255, 255)');

    // Під своїм емодзі час — на плашці дати, а не світлий, як на бульбашці
    await sendMessage(page, '🎉');
    expect(await style(message(page, '🎉').getByText(/^\d\d:\d\d$/), 'color')).toBe('rgb(44, 59, 57)');

    // Цитата у своїй бульбашці: автор білий, кільце фокусу біле (акцентне злилося б з бульбашкою)
    await messageMenu(page, 'Solid bubble', 'Reply');
    await sendMessage(page, 'Quoted reply');

    const quote = message(page, 'Quoted reply').getByRole('button');

    expect(await style(quote.getByText('Olena', { exact: true }), 'color')).toBe('rgb(255, 255, 255)');

    await page.keyboard.press('Shift');
    await quote.focus();
    await expect.poll(async () => style(quote, 'outline-color')).toBe('rgb(255, 255, 255)');

    if (!isPhone()) {
        expect(await style(chatItem(page, 'Marko'), 'background-color')).toBe('rgb(226, 241, 238)');
        expect(await style(page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Chats/ }), 'border-bottom-color')).toBe(ACCENT);
    }

    const settings = await openSettings(page);
    const heading = settings.getByRole('heading', { name: 'Appearance' });

    expect(await style(heading, 'font-weight')).toBe('600');
    expect(await style(heading, 'text-transform')).toBe('none');
    expect(await style(heading, 'color')).toBe(MUTED);

    await other.context().close();
});

// Рядок під відкритим контекстним меню підсвічується (select row), доки меню відкрите
test('the message under an open context menu is highlighted until the menu closes', async ({ page, browser }) => {
    test.skip(isPhone(), 'the phone opens a bottom sheet with a preview');
    const other = await newUserPage(browser);
    const otherEmail = await signUp(other, 'Marko');

    await signUp(page, 'Olena');
    await addContact(page, otherEmail);
    await sendMessage(page, 'Under the menu');

    const row = page.locator('[data-message-id]').filter({ has: message(page, 'Under the menu') });

    expect(await style(row, 'background-color')).toBe('rgba(0, 0, 0, 0)');

    const menu = await openMessageMenu(page, 'Under the menu');

    await expect(menu).toBeVisible();
    await expect.poll(async () => style(row, 'background-color')).toBe('rgba(11, 122, 117, 0.12)');

    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect.poll(async () => style(row, 'background-color')).toBe('rgba(0, 0, 0, 0)');

    await other.context().close();
});

// Поле з помилкою у фокусі — червоні рамка й м'яке кільце (dangerRing), а не акцентні
test('a field with an error keeps the danger border and gets the danger ring in focus', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();

    const email = page.getByLabel('Email');
    const password = page.locator('.mantine-PasswordInput-root .mantine-Input-input');

    await expect(email).toHaveAttribute('aria-invalid', 'true');

    for (const [ field, focus ] of [ [ email, email ], [ password, page.getByLabel('Password', { exact: true }) ] ] as const) {
        await focus.focus();
        await expect.poll(async () => style(field, 'box-shadow')).toContain(DANGER_RING);
        await expect.poll(async () => style(field, 'border-top-color')).toBe(DANGER);
    }
});

// Між md (768) і ~1040px вітрина й форма звужуються поруч: вітрина не заходить під форму й нічого не прокручується вбік
for (const path of [ '/login', '/signup' ]) {
    test(`on a narrow desktop the showcase of ${ path } stays beside the form`, async ({ page }) => {
        test.skip(isPhone(), 'the phone has no showcase');
        await page.setViewportSize({ width: 800, height: 900 });
        await page.goto(path);

        const showcase = await page.locator('section[aria-hidden="true"]').boundingBox();
        const form = await page.getByRole('main').boundingBox();

        expect(showcase).not.toBeNull();
        expect(form).not.toBeNull();
        expect(showcase!.x + showcase!.width).toBeLessThanOrEqual(form!.x + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(800);
    });
}

// Кнопка з оком слухає ще й click читача екрана (detail = 0): Enter, Space і клік мишею мусять перемикати рівно один раз
test('Enter, Space and a click on the eye button toggle the password once', async ({ page }) => {
    await page.goto('/login');

    const field = page.getByLabel('Password', { exact: true });
    const toggle = page.getByRole('button', { name: 'Show password' });

    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(field).toHaveAttribute('type', 'text');
    await page.keyboard.press('Enter');
    await expect(field).toHaveAttribute('type', 'password');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(field).toHaveAttribute('type', 'text');
});

// Від md вітрина ліворуч, знак у колонці форми схований (він у вітрині); на телефоні навпаки
test('the auth screen shows the showcase on desktop and the logo above the heading on the phone', async ({ page }) => {
    await page.goto('/login');

    const showcase = page.locator('section[aria-hidden="true"]');
    const formLogo = page.getByRole('main').getByText('Chat', { exact: true });

    if (isPhone()) {
        await expect(showcase).toBeHidden();
        await expect(formLogo).toBeVisible();
    } else {
        await expect(showcase).toBeVisible();
        await expect(formLogo).toBeHidden();
    }
});

// iPad горизонтально (1024×768): вітрина входу вища за екран, а форма все одно посередині екрана, не колонки
test('on a short desktop screen the sign-in form stays in the middle of the screen', async ({ page }) => {
    test.skip(isPhone(), 'the phone has no showcase');
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/login');

    const column = await page.getByRole('main').locator('> div').boundingBox();

    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(768);
    expect(column).not.toBeNull();
    expect(Math.abs(column!.y + column!.height / 2 - 384)).toBeLessThanOrEqual(1);
});

// Review Focus 4: System іде за темою ОС одразу, ручний вибір переживає перезавантаження; смуга браузера — за темою застосунку
test.describe('colour scheme', () => {
    // Тло сторінки — --chat-bg (тло розмови)
    const LIGHT_BG = 'rgb(225, 232, 229)';
    const DARK_BG = 'rgb(14, 20, 21)';

    const bodyBackground = (page: Page) => style(page.locator('body'), 'background-color');
    const barColors = (page: Page) => page.locator('meta[name="theme-color"]').evaluateAll(metas => metas.map(meta => meta.getAttribute('content')));

    test('a dark system gives the dark background and a dark browser bar', async ({ page }) => {
        test.skip(isPhone(), 'same scheme logic on both projects');
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.goto('/login');

        await expect.poll(async () => bodyBackground(page)).toBe(DARK_BG);
        await expect.poll(async () => barColors(page)).toEqual([ '#151C1D', '#151C1D' ]);
    });

    test('System follows the OS while the app is open, a manual Light survives a reload', async ({ page }) => {
        test.skip(isPhone(), 'same scheme logic on both projects');
        await signUp(page, 'Theme');

        const settings = await openSettings(page);
        const theme = settings.getByRole('radiogroup', { name: 'Theme' });

        await expect(theme.getByRole('radio', { name: 'System' })).toBeChecked();

        await page.emulateMedia({ colorScheme: 'dark' });
        await expect.poll(async () => bodyBackground(page)).toBe(DARK_BG);
        await expect.poll(async () => barColors(page)).toEqual([ '#151C1D', '#151C1D' ]);

        await theme.getByText('Light', { exact: true }).click();
        await expect.poll(async () => bodyBackground(page)).toBe(LIGHT_BG);

        await page.reload();
        await expect(page.getByRole('searchbox', { name: 'Search', exact: true })).toBeVisible();
        await expect.poll(async () => bodyBackground(page)).toBe(LIGHT_BG);
        await expect.poll(async () => barColors(page)).toEqual([ '#FFFFFF', '#FFFFFF' ]);
    });
});
