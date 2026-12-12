const { test, expect } = require('@playwright/test');

const appleProducts = [
    'Apple Juice (1000ml)',
    'Apple Pomace',
    'Pineapple Juice (1000ml)',
];
const controlProduct = 'Banana Juice (1000ml)';

async function openSearch(page) {
    const catalog = page.getByRole('main');
    await expect(catalog.getByText('All Products', { exact: true })).toBeVisible();
    await expect(catalog.getByText(controlProduct, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Open search', exact: true }).click();
}

async function search(page, query) {
    const input = page.getByRole('textbox');
    await input.fill(query);
    await input.press('Enter');

    await expect(page).toHaveURL('/#/search?q=' + query);
    const heading = page.getByRole('main').getByText('Search Results - ' + query, { exact: true });
    await expect(heading).toBeVisible();
}

async function expectAppleProducts(page) {
    const results = page.getByRole('main');
    const cards = results.getByRole('article');
    await expect(cards).toHaveCount(appleProducts.length);
    for (const product of appleProducts) {
        await expect(cards.getByText(product, { exact: true })).toBeVisible();
    }
    await expect(results.getByRole('status')).toHaveText('1 – 3 of 3');
}

test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();
    await openSearch(page);
});

test('JS-TC-01 Поиск по части названия оставляет три товара с apple', async ({ page }) => {
    await search(page, 'apple');
    await expectAppleProducts(page);
    await expect(page.getByText(controlProduct, { exact: true })).toHaveCount(0);
});

test('JS-TC-02 При отсутствии совпадений исчезают прежние карточки', async ({ page }) => {
    await search(page, 'apple');
    await expectAppleProducts(page);

    await search(page, 'zzzzpr7nomatch');
    const results = page.getByRole('main');
    await expect(results.getByText('No results found', { exact: true })).toBeVisible();
    const hint = "Try adjusting your search to find what you're looking for.";
    await expect(results.getByText(hint, { exact: true })).toBeVisible();
    await expect(results.getByRole('article')).toHaveCount(0);
    await expect(results.getByRole('status')).toHaveText('0 of 0');
});

test('JS-TC-03 Запросы apple и APPLE дают одинаковый набор товаров', async ({ page }) => {
    await search(page, 'apple');
    await expectAppleProducts(page);

    await page.goto('/');
    await openSearch(page);
    await search(page, 'APPLE');
    await expectAppleProducts(page);
});
