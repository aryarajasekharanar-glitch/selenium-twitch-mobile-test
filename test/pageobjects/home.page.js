const Page = require('./page')

/**
 * Page object for the Twitch homepage (m.twitch.tv).
 * Twitch redirects mobile-emulated sessions from twitch.tv to m.twitch.tv
 * automatically based on User-Agent — this is expected behavior, not a bug.
 */
class HomePage extends Page {
    get searchInput() {
        // data-a-target is Twitch's own stable QA attribute,
        // far more reliable than the auto-generated styled-components classes
        return $('[data-a-target="tw-input"]')
    }

    get browseNavLink() {
        return $('a[href="/directory"]')
    }

    async open() {
        await browser.url('https://www.twitch.tv')
        // Twitch shows an "Open in App" interstitial on some sessions; dismiss if present
        await this.dismissAppPromptIfPresent()
    }

    async dismissAppPromptIfPresent() {
        const keepUsingWeb = await $('button*=Keep using web')
        const isPresent = await keepUsingWeb.isExisting()
        if (isPresent) {
            await keepUsingWeb.click()
        }
    }

    /**
     * Navigates to the Browse/directory page, where the search box lives.
     */
    async goToBrowse() {
        await this.browseNavLink.waitForClickable()
        await this.browseNavLink.click()
        await this.dismissAppPromptIfPresent()
    }

    /**
     * Searches for a given term using the directory search input.
     */
    async searchFor(term) {
        await this.searchInput.waitForDisplayed()
        await this.searchInput.click()
        await this.searchInput.setValue(term)
        await browser.pause(800)
    }
    get firstCategorySuggestion() {
        // Targets the dropdown link whose href points to a category page
        return $('a[href*="/directory/category/"]')
    }

    async clickFirstCategorySuggestion() {
        await this.firstCategorySuggestion.waitForClickable()
        await this.firstCategorySuggestion.click()
    }
}

module.exports = new HomePage()