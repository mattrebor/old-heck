# Todo

## Completed ✅

- ✅ (HIGH) fix bug with bid retaining after blind bid toggle
- ✅ (HIGH) allow selecting player to start with first round
- ✅ (HIGH) add an icon to ending play early
- ✅ (HIGH) make bid entry touch friendly and not requiring keyboard
- ✅ (HIGH) add ability to delete a game on the MyGamesPage
- ✅ (HIGH) remove unused GameHistoryPage
- ✅ (HIGH) fix avatar in horizontal score breakdown. it should show name below the avatar instead of next to it
- ✅ (MEDIUM) save automatically when bids are entered
- ✅ (HIGH) add intermediate score review phase between rounds with point deltas on mobile
- ✅ (MEDIUM) add logout functionality
- ✅ (HIGH) Make the number of decks input touch friendly
- ✅ (HIGH) consistent Blind badge above the bid count instead of next to it. Also, make sure that spacing the same with or without the blind badge
- ✅ (HIGH) show bid count consistently. Bid: (count). Don't include the books as a unit next to the count
- ✅ (HIGH) make the copy link button the GameViewPage behave consistently. Specifically, with the animation effect.
- ✅ (HIGH) When all players made a blind bid and then we move into the results collection phase skipping the regular bids phase the view only page still shows the regular bid phase. It should switch the results collection instead. It currently switches only after the first result is inputted.
- ✅ (HIGH) In the bid collector, as soon as an input is made then the bidding is moved to the next player. There should some small delay to allow the owner to adjust up or down the bids. If there's no change for a certain time when move to the next player
- ✅ (HIGH) the blind bid declaration and bid collection should be done in the same order as regular bids (showing indicators doesn't make sense since blind bidding is optional)
- ✅ (HIGH) refactor duplicated bidding logic between BidCollector and GameViewPage into reusable utilities
- ✅ (HIGH) fix number of decks input width - was too wide
- ✅ (HIGH) fix 2-second bid delay timer to start on first click instead of second
- ✅ (HIGH) fix bid synchronization between entry and view-only pages during 2-second delay window
- ✅ (HIGH) fix blind bids showing -1 when transitioning to regular bidding phase
- ✅ (MEDIUM) fix view-only page spacing/overflow with blind bid results
- ✅ (MEDIUM) remove bullseye (🎯) first bidder indicator, keep only pointer and checkmark
- ✅ (HIGH) add collaborative share link feature for one-time edit access
- ✅ (HIGH) move share links to header menu in modal (less prominent, saves space above fold)
- ✅ (HIGH) add running totals to score breakdown with per-round deltas
- ✅ (MEDIUM) simplify mobile score breakdown collapsed view to show only running totals
- ✅ (HIGH) add player reordering capability on game setup page with up/down arrows
- ✅ (MEDIUM) move delete player button to left of avatar (away from reorder arrows)
- ✅ (HIGH) add player reordering to edit game setup dialog
- ✅ (MEDIUM) add "Continue to Regular Bidding" button at top of blind bid phase (skip scrolling)
- ✅ (MEDIUM) reduce bid input delay from 2 seconds to 1.5 seconds
- ✅ (HIGH) make result buttons (Made it/Missed it) side by side on mobile for compact layout
- ✅ (MEDIUM) hide radio buttons in result cards for cleaner appearance
- ✅ (HIGH) show score review phase after round 1 (was auto-starting round 2)
- ✅ (LOW) allow editing blind bid, bids and results

## Remaining

- (HIGH) Fix Top 3 / Bottom 3 on the TV when many players are tied, which is common in early rounds. `TvMiniLeaderboard` and `getHighlight` in `TvStandingsList` pick players by position instead of rank, so some tied players are shown or highlighted and others with the same score are not, and players tied for the lead can be in the Bottom 3. `TvPodium` also shows at most 4 runners-up, so ties can be cut off there too.
- (HIGH) Short address for the TV view, because typing the full one with a TV remote is painful. Idea: a fixed `/tv` page to bookmark once on the TV. It shows a 4-character code, and the owner enters that code on their phone to send the game there, so nothing is typed on the TV. The next game can go to the same TV without touching it. The site's domain is long too, so point one short link (from a URL shortener, or a short domain) at `/tv`. Don't shorten each game's link: that means typing a new one every time.
- (MEDIUM) Show score breakdown at the top of the page when blind bid phase
- (MEDIUM) do not allow blind bids of 0. It needs to be greater than 0
- (LOW) The staging E2E job still runs against the prod Firebase project and leaves orphan test games (real-mode `deleteGame` is a no-op). Consider a separate staging Firebase project so post-merge E2E doesn't write to prod. Note: PR E2E now runs fully isolated against the emulator, so this is no longer on the critical path.
