import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()
        # Start server
        import subprocess
        import os
        env = os.environ.copy()
        process = subprocess.Popen(["npm", "run", "dev"], env=env)

        # Wait for server to start
        await asyncio.sleep(8)

        try:
            await page.goto("http://localhost:3000")
            await page.wait_for_selector("text=OviCare")
            await page.screenshot(path="final_verification.png")
            print("Final verification screenshot saved.")

            # Click Launch System Demo
            await page.click("text=Launch System Demo")
            await asyncio.sleep(3)
            await page.screenshot(path="final_dashboard.png")
            print("Final dashboard screenshot saved.")

        except Exception as e:
            print(f"Verification failed: {e}")
        finally:
            process.terminate()
            await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
