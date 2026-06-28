const HomePage = require('../pageobjects/home.page')
const StreamerResultsPage = require('../pageobjects/streamerResults.page')
const StreamerChannelPage = require('../pageobjects/streamerChannel.page')

describe('Twitch mobile search and streamer selection', () => {
    it('should search for StarCraft II, select a streamer, and capture a screenshot once the stream loads', async () => {
        // Step 1: Go to Twitch
        await HomePage.open()

        // Step 2 & 3: Click search (via Browse, where the search input lives) and input "StarCraft II"
        await HomePage.goToBrowse()
        await HomePage.searchFor('StarCraft II')
        await HomePage.clickFirstCategorySuggestion()

        // Step 4: Scroll down 2 times
        await StreamerResultsPage.scrollDownTimes(2)

        // Step 5: Select one streamer (first card, for deterministic/repeatable results)
        await StreamerResultsPage.selectStreamerByIndex(0)

        // Step 6: On the streamer page, handle any modal, wait until loaded, take a screenshot
        await StreamerChannelPage.dismissModalIfPresent()
        await StreamerChannelPage.waitForStreamToLoad()

        // Verify actual playback state, not just that the element exists
        // and is visible — a paused player should fail this check.
        await browser.waitUntil(
            async () => StreamerChannelPage.isActuallyPlaying(),
            {
                timeout: 10000,
                timeoutMsg: 'Video did not start playing within the expected time'
            }
        )

        await StreamerChannelPage.takeScreenshot('./screenshots/streamer-page.png')

        const isPlaying = await StreamerChannelPage.isActuallyPlaying()
        expect(isPlaying).toBe(true)
    })
})