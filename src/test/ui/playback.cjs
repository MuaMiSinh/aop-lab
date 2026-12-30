// Start the packaged app first, then run with Node and Playwright Chromium.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const url = process.argv[2] || "http://127.0.0.1:8090/";

const aspect = n => "LoanAspect.java:" + n;
const loan = n => "Loan.java:" + n;
const before = [15, 17, 25, 26].map(aspect).concat(loan(14));
const borrow = [...before, "AopLoanService.java:8", loan(20), loan(21)];
const paths = {
    SUCCESS: [...borrow, loan(24), loan(25), aspect(31), aspect(41), aspect(19)],
    EMPTY: [...borrow, loan(22), aspect(36), aspect(41), aspect(19)],
    DENIED: [...before, loan(15), aspect(19)]
};

async function verify(page) {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(6000);
    const ready = () => page.waitForSelector("#workspace:not([aria-busy]) #snippet .highlight");
    const click = selector => page.locator(selector).click();
    const checkLine = async expected => {
        const highlighted = page.locator("#snippet .highlight");
        assert.equal(await highlighted.count(), 1);
        const number = await highlighted.getAttribute("data-number");
        assert.equal(await page.locator("#filename").textContent() + ":" + number, expected);
        assert.equal(await page.locator("#line-number").textContent(), "Dòng " + number);
        assert.ok((await page.locator("#explain").textContent()).length > 20);
    };

    await page.goto(url);
    await ready();
    for (const [scenario, path] of Object.entries(paths)) {
        await click('[data-scenario="' + scenario + '"]');
        await ready();
        const seek = page.locator("#seek");
        assert.equal(await seek.getAttribute("max"), String(path.length));
        assert.ok(await page.locator("#prev-line").isDisabled());
        for (const [i, line] of path.entries()) {
            if (i) await click("#next-line");
            await checkLine(line);
            assert.equal(await seek.inputValue(), String(i + 1));
            assert.equal(await page.locator("#position").textContent(), "Lệnh " + (i + 1) + "/" + path.length);
        }
        assert.ok(await page.locator("#next-line").isDisabled());
        assert.equal(await page.locator("#run-demo").innerText(), "Chạy lại");
        for (const line of path.slice(0, -1).reverse()) {
            await page.keyboard.press("ArrowLeft");
            await checkLine(line);
        }
        await page.keyboard.press("Shift+ArrowRight");
        await checkLine(aspect(26));
        await page.keyboard.press("ArrowRight");
        await checkLine(loan(14));
        await click("#prev-line");
        await checkLine(aspect(26));
        await seek.press("End");
        await checkLine(path.at(-1));
        await seek.press("Home");
        await checkLine(path[0]);
        await seek.press("ArrowRight");
        await checkLine(path[1]);
        console.log(scenario, path.length, "statements in both directions");
    }

    await page.locator("#speed").selectOption("0.25");
    await click("#run-demo");
    await page.locator("#speed").selectOption("2");
    await page.waitForSelector('#snippet .highlight[data-number="14"]');
    await click("#run-demo");
    await page.waitForTimeout(800);
    await checkLine(loan(14));
    assert.equal(await page.locator("#run-demo").innerText(), "Tiếp tục");
    await click("#run-demo");
    await page.getByText("Chạy lại", { exact: true }).waitFor();
    await checkLine(aspect(19));
    await click("#run-demo");
    await ready();
    await checkLine(aspect(15));
    await click("#next-line");
    await page.waitForTimeout(800);
    await checkLine(aspect(17));
    await click("#run-demo");
    await click('[data-scenario="SUCCESS"]');
    await ready();
    await page.waitForTimeout(800);
    await checkLine(aspect(15));
    await click("#run-demo");
    await click("#seek"); // The middle stop in the 13-statement success path.
    await checkLine(paths.SUCCESS[6]);
    assert.equal(await page.locator("#run-demo").innerText(), "Tiếp tục");
    await page.waitForTimeout(800);
    await checkLine(paths.SUCCESS[6]);
    for (const width of [320, 390, 768, 1024, 1366]) {
        await page.setViewportSize({ width, height: 768 });
        assert.ok(await page.locator("#snippet").isVisible(), "Missing code at " + width);
        const playButton = await page.locator("#run-demo").boundingBox();
        assert.ok(playButton && playButton.y >= 0 && playButton.y + playButton.height <= 768,
            "Playback control outside viewport at " + width);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            "Horizontal overflow at " + width);
    }
    assert.deepEqual(errors, []);
    console.log("Speed, pause, resume, replay, manual stepping and scenario reset OK");
}

(async () => {
    const browser = await chromium.launch();
    try {
        await verify(await browser.newPage());
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
