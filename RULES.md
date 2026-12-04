# One Punch Man - Rules
Version: 0.3

Multiplayer. Each player secretly backs one favourite hero.
**[S]** = my suggestion filling a gap. It stands until you change it.

## Goal
- **Win**: at the end of the game, the player whose favourite hero is ranked
  highest on the ladder wins.
- **Everyone loses** if civilians reach 0. [S, kept from v0.2]

## Components (pen & paper)
- **Civilians track**: one row of 30 boxes, shared. A death = cross out a box.
- **Money**: each player has their own money, tally marks on paper. Start with
  5 each. [S]
- **Monster deck**: each monster card has
  - a picture with a grid overlay. Some cells are **health cells**; cross them
    all out to kill it. Use a plastic sleeve + dry-erase marker.
    The grid has one extra empty row/column on every side, so stencils can
    hang over the monster's edge (small monsters get no advantage).
  - **Toll**: civilians it kills at the end of each round it survives.
  - **Fame**: how many fame tokens it drops when killed.
  - **Terminal** or not: a terminal monster ends the encounter when killed.
- **Hero deck**: each hero card has a name, a picture, **lives**, and:
  - a **move** per class (C / B / A / S). A move is a named attack pattern
    (a cardboard stencil with holes). Moves are shared between heroes, so each
    stencil is made once;
  - an **attack effect**: usually using a move, maybe with extras;
  - a **support effect**: happens automatically at the end of the round if the
    hero is active but didn't attack. E.g. Mumen Rider: rescue 1 civilian
    (un-cross 1 box).
- **Damage counters**: put one on a hero each time they take a hit.
- **Saitama card**: shuffled into the hero deck (see Saitama). He also has a
  ladder token.
- **Ladder** sheet: 16 numbered slots, ranked best (1) to worst (16), grouped
  into classes: S 1–2, A 3–5, B 6–10, C 11–16.
  Each hero has a token on the ladder.

## Setup
- Monster deck: shuffle the 12 normal monsters into 3 stacks of 4. Put a
  terminal monster at the bottom of each (Deep Sea King, Elder Centipede, Boros)
  and stack them in that order, so Boros comes last. [S]
- Shuffle the hero deck, Saitama included.
- Place every hero's token on the ladder in random order, with Saitama in the
  bottom slot.
- **Hero pool**: deal heroes face up until the pool has (number of players + 1)
  heroes.

## Structure
- **Game** = encounters, until the monster deck is empty.
- **Encounter** = a chain of monsters, ending when a terminal monster dies.
- **Round** = the steps below, repeated within an encounter.

## Your heroes
- **Hiring** a hero from the pool costs by their class at that moment:
  C 1, B 2, A 3, S 4. [S] The hero becomes **yours** (affiliated) and stays in
  front of you for the rest of the game.
- A hired hero is **active** for the current encounter.
- In a later encounter your hero starts inactive. **Rehire** them for 1 money
  to make them active again. [S: "next fight" = next encounter]
- Only you can use your heroes.

## Round
1. **Monster**: if no monster is in play, draw the next one.
2. **Deploy**: players take turns around the table. On your turn either
   - **hire** a hero from the pool: pay their class cost, then they attack; or
   - **rehire** one of your inactive heroes: pay 1, then they attack; or
   - **use** one of your active heroes who hasn't acted this round (free); or
   - **pass**.

   After each turn, refill the hero pool to (number of players + 1).
   If Saitama is drawn, he **appears** (see Saitama) and you draw a replacement.
   Unhired heroes stay in the pool. [S]
   Each hero acts at most once per round. The round's deploy step ends when
   everyone passes in a row.
3. **Attack**: pick one of the hero's moves of their current class or any lower
   class, and lay its stencil anywhere on the monster grid. You may rotate it
   but not mirror it. It must fit inside the grid. Cross out the health cells
   under the holes.
4. **Monster dies?** When all its health cells are crossed:
   - The player whose hero landed the killing blow gives out its fame tokens.
     [S] Only heroes ranked above Saitama can receive them.
     1 fame token = the hero moves **up one slot** on the ladder and swaps with
     the hero above. Crossing into a new class = new move.
   - Non-terminal: the next monster is drawn at the start of next round.
   - Terminal: the encounter ends (see End of encounter).
5. **Support**: every active hero who didn't attack this round applies their
   support effect, for their owner.
6. **Toll**: if a monster is still alive at the end of the round, it hits for
   its toll:
   - Each hero who attacked it this round **blocks 1 hit**, in attack order,
     and takes 1 damage counter. [S]
   - The remaining hits each kill 1 civilian.
   - A hero with damage counters equal to their lives is **knocked out**: they
     can't act, support or block for the rest of the encounter.
7. **Saitama**: if he has appeared, he kills the monster now. Saitama takes
   its fame tokens (he moves up the ladder).

## Saitama
- He is a card in the hero deck. When drawn, he appears and stays until the
  encounter ends.
- At the end of each round, he kills every monster in play and takes their
  fame tokens himself.
- Heroes ranked below Saitama on the ladder can't gain fame.
- **Favourite heroes**: the first time Saitama appears in the game, each player
  secretly draws 2 hero cards (not Saitama) and keeps one as their favourite.
  If Saitama never appeared, do this at the end of the game. [S]

## End of encounter
- **Payday**: each player gains 1 money per 3 living civilians. [S]
- **Regrowth**: add back 2 civilians (un-cross 2 boxes).
- All heroes become inactive and lose their damage counters.
- Saitama goes back into the hero deck; reshuffle the deck.
