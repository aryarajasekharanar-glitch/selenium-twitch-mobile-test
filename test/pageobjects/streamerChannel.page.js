const Page = require('./page')

/**
 * Page object for an individual streamer's channel page.
 * Handles the "mature content" / consent modal that can appear before
 * the video player loads, as called out explicitly in the assignment notes.
 */
class StreamerChannelPage extends Page {
    get videoPlayer() {
        return $('video')
    }

    /**
     * Twitch sometimes shows a mature-content or cookie-consent modal
     * before the stream loads. We detect common dismiss-button patterns
     * and click whichever is present, rather than assuming one fixed selector,
     * since the exact modal shown can vary by content rating and region.
     */
    async dismissModalIfPresent() {
        const possibleDismissSelectors = [
            'button*=Start Watching',   // mature content warning
            'button*=Accept',           // cookie/consent banners
            '[data-a-target="content-classification-gate-overlay-start-watching-button"]'
        ]

        for (const selector of possibleDismissSelectors) {
            const el = await $(selector)
            const exists = await el.isExisting().catch(() => false)
            if (exists) {
                await el.click()
                return true
            }
        }
        return false
    }

    /**
     * Waits for the video player to be present and visibly rendering,
     * which is our signal that "all is loaded" per the assignment's step 6.
     */
    async waitForStreamToLoad() {
        await this.videoPlayer.waitForExist({ timeout: 20000 })
        await this.videoPlayer.waitForDisplayed({ timeout: 20000 })
        await this.clickPlayIfPaused()
    }

    /**
     * Twitch's player sometimes pauses awaiting an explicit user gesture
     * before playback begins (a stricter autoplay policy than the
     * --autoplay-policy Chrome flag alone overrides for this player).
     * We click the visible play button when present to start playback.
     */
    async clickPlayIfPaused() {
        const isPaused = await browser.execute(() => {
            const video = document.querySelector('video')
            return video ? video.paused : false
        })

        if (isPaused) {
            // Twitch renders multiple stacked overlay layers above the <video>
            // element (data-a-target="player-overlay-click-handler"), and the
            // exact one receiving pointer events can vary. Rather than guessing
            // which DOM node is "on top", we dispatch a real click directly at
            // the video's own coordinates via the browser, bypassing WebdriverIO's
            // strict element hit-testing that fails when siblings overlap visually.
            await browser.execute(() => {
                const video = document.querySelector('video')
                const rect = video.getBoundingClientRect()
                const x = rect.left + rect.width / 2
                const y = rect.top + rect.height / 2
                const target = document.elementFromPoint(x, y)
                if (target) {
                    target.dispatchEvent(new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                        clientX: x,
                        clientY: y
                    }))
                }
            })
            // Give playback a moment to actually start before we check/screenshot
            await browser.pause(2000)
        }
    }

    async takeScreenshot(filePath) {
        await browser.saveScreenshot(filePath)
    }

    /**
     * Confirms actual playback has started, rather than only checking
     * that the <video> element is present and visible. A visible-but-paused
     * player should NOT count as "loaded" for this test's purposes.
     */
    async isActuallyPlaying() {
        return browser.execute(() => {
            const video = document.querySelector('video')
            return video ? !video.paused && video.readyState >= 3 : false
        })
    }
}

module.exports = new StreamerChannelPage()