const Page = require('./page')

/**
 * Page object for the search results / category directory page
 * (e.g. m.twitch.tv/directory/category/starcraft-ii)
 * This is where streamer cards are listed after searching.
 */
class StreamerResultsPage extends Page {
    get streamerCards() {
        // Each live streamer listing is wrapped in an <article> tag.
        // We avoid relying on Twitch's hashed styled-components classes
        // (e.g. ScCoreLink-sc-16kq0mq-0) since those change between deploys.
        return $$('article')
    }

    /**
     * Scrolls down the results page by one viewport height.
     * Twitch lazy-loads more streamer cards as you scroll, which is
     * exactly the behavior the assignment's "scroll down 2 times" step targets.
     */
    async scrollDown() {
        await browser.execute(() => {
            window.scrollBy(0, window.innerHeight)
        })
        // Small pause to let lazy-loaded cards render before the next scroll/action.
        // This is a deliberate, short, fixed wait — not used for synchronization
        // with page state (that's handled by explicit waits elsewhere), only to
        // let the scroll-triggered lazy-load fetch settle visually.
        await browser.pause(1000)
    }

    async scrollDownTimes(times) {
        for (let i = 0; i < times; i++) {
            await this.scrollDown()
        }
    }

    /**
     * Selects a streamer card deterministically by index (default: first card).
     * Picking the first card (rather than a random one) keeps the test
     * repeatable and avoids introducing flakiness from Twitch's live,
     * constantly-changing streamer list.
     */
    async selectStreamerByIndex(index = 0) {
        const cards = await this.streamerCards
        const targetCard = cards[index]
        await targetCard.waitForExist()

        // The clickable stream-title link lives inside an <h2> inside the card
        const titleLink = await targetCard.$('.//h2/ancestor::a[1]')
        await titleLink.waitForExist()
        await titleLink.waitForClickable()
        await titleLink.click()
    }
}

module.exports = new StreamerResultsPage()