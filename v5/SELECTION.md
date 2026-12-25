# Cricket Dynasty V5 • Selection Room

## Product decision

Give two fans the same flawed XI and ask which three players they would change. Both can see the constraint. Neither gets to see the other’s choices in the UI before locking. The result explains the biggest points difference and a legal change that would have improved the score. The intended length of the first turn is under two minutes. That target needs playtesting.

A [review of 21 studies](https://journalofsportbehavior.org/index.php/JSB/article/view/15) found entertainment, competition, social interaction and enjoyment among the most frequently reported motives. The [FanSMI research](https://www.tandfonline.com/doi/abs/10.1080/16184742.2012.752855) adds knowledge, team management and bonding with friends. These are hypotheses for this audience. No Cricket Dynasty retention lift has been measured.

[Beat My 11](https://beatmy11.com/ipl/) gives fans a constrained player pool through spins. [Mock auctions](https://megaauction.in/) put scarcity in a shared budget. Here the scarce resource is a substitution. The captain clue makes following team news useful. A new player has a ready-made team, while an experienced selector can draft from zero.

## Shipped in this preview

- The daily feature changes at midnight IST. A match day prioritizes a scheduled BBL fixture with players. Off days rotate curated challenges. More fixtures are available under Fixtures. Date filters show Tests for their five scheduled days.
- Daily and open drafts use the same 11-player balance rules. Game pitch targets are fictional. A captain clue rewards a verifiable fact. Designated roles are game categories, separate from eligibility for the actual match.
- View squads shows the date, venue, time in India, squad source and the players on each side before drafting. Each side can earn up to 80 points for meeting role targets and 20 for solving the captain clue. Results are immediate. The [2023 final XIs](https://www.bcci.tv/matches/092337b2-25ac-47b5-b4b7-d40447f16c4a/india-vs-australia/scorecard) are a squad puzzle under Include past. Pre-change invitations for the old final expire because the scoring rules changed.
- Friend links carry a fixture, game day, roster version and picks in the fragment. Local validation recalculates both scores. A changed squad invalidates stale links. Anyone can inspect a link, edit a legal lineup or replay a challenge. No verified ranking, synchronized multiplayer or server-enforced deadline. History lives on the device. GitHub feedback opens for user review and requires an account.
- Run node v5/build.mjs from the repository root. Vercel serves the static dist directory. The original index remains in Git, copied unmodified to /classic. Legacy #duel= links route there. Prior solo links use /v5/chase. V5 does not load the V4 Clarity tag.
- Run node --test v5/*.test.mjs v5/rival-arena/*.test.mjs on Node 22.12+ or 24. Verify /, /#fixtures, /classic, a fresh invite and a returned invite in Preview. Keep main on V4 until promotion is approved.

## Calendar maintenance

The snapshot covers 26 December 2026 through 26 January 2027 including the final. Use [Big Bash](https://www.bigbash.com.au/matches), [Cricket Australia](https://www.cricket.com.au/matches), [Cricket TV](https://tv.cricket.com.au/cricket-tv/bbl-16), the [BBL season announcement](https://www.cricket.com.au/news/4534480/bbl16-big-bash-league-season-schedule-fixture-announced-dates-chennai-christmas-eve-canberra-melbourne-derby) and [fixture cross-check](https://cricmad.me/bbl-schedule/). Match 40 follows Cricket TV's 09:15 UTC time. Clubs are from [Cricket Australia's contracting list](https://www.cricket.com.au/news/4440305/every-squad-updated-lists-big-bash-2026-27-bbl16-ins-and-outs-player-movement-strikers-heat-hurricanes-renegades-stars-scorchers-sixers-thunder) as linked in calendar.mjs. The [Stars team sheet](https://www.melbournestars.com.au/news/4627811/bbl-squad-allen-in-for-boxing-day-debut) and Cricket Australia's match preview supply the Perth game. Board links in calendar.mjs and boards.mjs cover international schedules and published squads. The match panel on Google was unavailable. Recheck changes with the competition and club sources.

Keep existing entries when editing v5/updates.json on v5-rival-arena. It is an object keyed by existing fixture ID, for example bbl12. Only add a verified patch. Omitted fields inherit from the calendar. Do not invent squads, results or start times. Dates in code use UTC with Z. Display is IST.

- For a schedule change use start, unknownTime false, venue and source. The latter is the official HTTPS source. Use refs for an array of further official HTTPS links.
- For a match squad include squads as two ordered arrays. Each is [pipe-separated full names string, matching role-letter string]. Use the order of teams in calendar.mjs. Each role character corresponds to exactly one name. B is batter, W keeper, P pace, S spin, A seam all-rounder, T spin all-rounder. Each side needs a keeper. Set note to the squad level and verification date. Confirm both sides before replacing the season pool.
- Include questions as an array of [cricket question, exact player name] pairs. Confirm the answer in that roster and reference the source. Refresh questions when players change. For an unlocked final or pending fixture add teams, codes, colors (two hex colours), league and the above fields.
- Preserve in-progress drafts. The first visit after a redeploy gets the updated schedule. Existing users can refresh. A team sheet change may invalidate old links.
- Maintain dates, times, venues, teams and published squads only. Store no match statistics or provider credentials. The daily task reviews official announcements before updating this branch. The game runs entirely in the browser.

## Next experiments

1. Observe five solo fans and five pairs. Check whether they understand the C button and the role constraints without help. Record time to first lock, successful locks per draft start and the first point of confusion. Ask which pick they would defend. Keep only aggregate measurements with appropriate disclosure.
2. Compare second games and accepted invitations for the daily puzzle and archive. Expand archive games if fans request more result reveals. Collect opt-in feedback on missing squads and misleading roles. Test a three-match friend series with a fresh constraint each round.
3. Before public rankings, use persistent rooms, server timestamps, locked selections, a versioned roster and identical puzzle rules. Provide an abandonment rule and a results review screen. Use real-time room subscriptions only for simultaneous drafts. Keep V4 saves and casual guest links available.
4. Promote a tested release only after fixture accuracy checks, a physical mobile pass, analytics review and explicit production approval. Roll back to the previous Vercel production deployment if legacy links or saves fail.
