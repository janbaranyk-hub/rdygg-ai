# RDY.GG GraphQL Schema Reference

**Endpoint:** `POST https://api.rdy.gg/graphql`

---

## Top-Level Queries

| Query | Args | Returns | Description |
|---|---|---|---|
| `matches` | `sport: Sport!`, `pagination: Pagination`, `statuses: [EventStatus!]`, `tiers: [TournamentTier!]`, `teams: [ID!]`, `players: [ID!]`, `tournaments: [ID!]`, `startAt: DateRange` | `MatchPage!` | Fetch matches with filters |
| `match` | `id: ID!`, `sport: Sport!` | `Match` | Single match by ID |
| `matchFilter` | `sport: Sport!`, `status: [EventStatus!]`, `tiers: [TournamentTier!]`, `teams: [ID!]`, `tournaments: [ID!]`, `startAt: DateRange` | `MatchFilter!` | Available filter values for matches |
| `matchesHead2Head` | `team1Id: ID!`, `team2Id: ID!`, `pagination: Pagination!` | `MatchPage!` | Head-to-head matches between two teams |
| `tournaments` | `sport: Sport`, `pagination: Pagination`, `statuses: [EventStatus!]`, `tiers: [TournamentTier!]`, `teams: [ID!]`, `tournaments: [ID!]`, `startAt: DateRange` | `TournamentPage!` | List tournaments with filters |
| `tournament` | `id: ID!`, `sport: Sport!` | `Tournament` | Single tournament by ID |
| `tournamentFilter` | `sport: Sport!`, `status: [EventStatus!]`, `tiers: [TournamentTier!]`, `teams: [ID!]`, `tournaments: [ID!]`, `startAt: DateRange` | `TournamentFilter!` | Available filter values for tournaments |
| `team` | `id: ID!`, `sport: Sport` | `Team` | Single team by ID |
| `teams` | `sport: Sport` | `[Team!]!` | All teams (optionally filtered by sport) |
| `player` | `id: ID!`, `sport: Sport!` | `Player` | Single player by ID |
| `players` | `sports: [Sport!]` | `[Player!]!` | All players (optionally filtered by sports) |
| `search` | `sport: Sport`, `query: String!` | `SearchResult!` | Search teams, players, tournaments by name |
| `cs2MapStatistics` | _(none)_ | `[CS2MapStatisticsEntry!]!` | Global CS2 map pick/ban/win rates |
| `cs2MapTeamStatistics` | `teamId: ID!` | `[CS2TeamMapStatisticsEntry!]!` | Per-team CS2 map stats |
| `heroRates` | `sport: Sport` | `HeroRates` | Hero pick/ban/win rates |
| `leaderboard` | `topTenOnly: Boolean` | `Leaderboard!` | User leaderboard |
| `currentUser` | _(none)_ | `User!` | Authenticated user (JWT) |

---

## Enums

### Sport
`DOTA_2` | `dota2` | `cs2` | `lol`

### EventStatus
`ONGOING` | `FINISHED` | `UPCOMING` | `CANCELLED`

### TournamentTier
`TIER_1` | `TIER_2` | `TIER_3`

### MatchType
`BO_1` | `BO_2` | `BO_3` | `BO_5` | ... up to `BO_25` | `ROUND_1`..`ROUND_8`

### PlayerRole
`UNDEFINED` | `DOTA2_SAFE_LANER` | `DOTA2_MID_LANER` | `DOTA2_OFF_LANER` | `DOTA2_SOFT_SUPPORT` | `DOTA2_HARD_SUPPORT` | `LOL_TOP` | `LOL_JUNGLE` | `LOL_MID` | `LOL_ADC` | `LOL_SUPPORT`

### CS2MapDraftType
`PICK` | `BAN` | `DECIDER`

### CS2Side
`CT` | `T`

### CS2RoundOutcome
`BOMB_DEFUSED` | `BOMB_EXPLODED` | `CT_ELIMINATION` | `T_ELIMINATION` | `TIME_RAN_OUT`

### Dota2Side
`RADIANT` | `DIRE`

---

## Input Types

### Pagination
```graphql
input Pagination {
  cursor: ID
  limit: Int
}
```

### DateRange
```graphql
input DateRange {
  from: String   # ISO date string
  until: String  # ISO date string
}
```

---

## Core Object Types

### Player
```
id: ID!
nickname: String!
realName: String
birthDate: String
country: Country!
stats: PlayerStats           # union -> CS2PlayerStats | Dota2PlayerStats | LolPlayerStats
role: PlayerRole
team: Team
teamHistory: [PlayerTeam!]!
achievements: [Tournament!]!
mostPlayedHeroes: [HeroStats!]!
recentMaps: PlayerRecentMapStatsPage!
tournaments: [TeamTournamentStandings!]!
profilePicture: String
cs2MapStats: [CS2PlayerMapStatisticsEntry!]!
mostPlayedMaps: [CS2Map!]!
```

### Team
```
id: ID!
name: String!
logo: String
mapWinRate: Float
tournamentsWon: [Tournament!]!
players: [Player!]!
recentMatches: [TeamMatch!]!
mostPlayedHeroes: [HeroStats!]!
tournaments: [TeamTournamentStandings!]!
recentMaps: TeamRecentMapStatsPage!
dota2TeamStatistics: Dota2TeamStatistics
cs2TeamStatistics: CS2TeamStatistics
lolTeamStatistics: LolTeamStatistics
```

### Match
```
id: ID!
tournament: Tournament!
teams: [Team!]!
eventStatus: EventStatus!
type: MatchType
startAt: String!
endAt: String
homeTeamId: String
winTeamId: String
maps: [GameMap!]
matchScore: [MatchScore!]!
twitchStreamUrl: String
isReady: Boolean!
matchOdds: [MatchMarketOdds!]
liveWidgetUrl: String
statsWidgetUrl: String
mapDraft: [CS2MapDraft!]!
sport: Sport!
```

### Tournament
```
id: ID!
name: String!
description: String
tier: TournamentTier
organizer: String
teamCount: Int
startAt: String
endAt: String
prizePool: Money
logo: String
teams: [Team!]!
matches: [Match!]!
location: String
winnerTeam: Team
eventStatus: EventStatus!
prizePoolDistribution: [PrizePoolRank!]!
stages: [TournamentStage!]!
outrightOdds: [OutrightOdds!]!
statistics: TournamentStatistics   # union
```

### GameMap
```
id: ID!
state: MapState!
winTeamId: String
order: Int!
startAt: String
endAt: String
durationSeconds: Int
teamMapResults: [TeamMapResult!]!    # union
mapScore: [MapScore!]!
isCurrent: Boolean!
rounds: [CS2RoundRow!]!
cs2Map: CS2Map
roundScores: RoundScores
```

### SearchResult
```
query: String!
sport: Sport!
teams: [Team!]!
players: [Player!]!
tournaments: [Tournament!]!
```

---

## Stat Types

### CS2PlayerStats
```
killParticipation: Float
kOverD: Float              # K/D ratio
hsPercentage: Float        # Headshot %
openingKills: Float
multikills: Float
adr: Float                 # Average Damage per Round
kills: Float
assists: Float
awpKills: Float
enemiesFlashed: Float
deaths: Float
flashAssists: Float
utilityDmg: Float
mapsPlayed: Int!
```

### Dota2PlayerStats
```
xpm: Int                       # XP per minute
gpm: Int                       # Gold per minute
kda: Float
killParticipation: Int
mapsPlayed: Int
creepsPerMinute: Float
deniesPerMinute: Float
heroDamagePerMinute: Float
heroHealingPerMinute: Float
wardsPlacedPerMap: Float
wardsDestroyedPerMap: Float
campsStackedPerMinute: Float
stunDurationPerMinute: Float
towerDamagePerMinute: Float
```

### CS2TeamStatistics
```
winRate: Float
roundWinRate: Float
ctRoundWinRate: Float
tRoundWinRate: Float
kOverD: Float
hsPercentage: Float
openingKills: Float
multikills: Float
adr: Float
kills: Float
assists: Float
awpKills: Float
enemiesFlashed: Float
deaths: Float
flashAssists: Float
utilityDmg: Float
pistolRoundWinRate: Float
killParticipation: Float
roundsPlayed: Int
matchesPlayed: Int
mapsPlayed: Int!
```

### Dota2TeamStatistics (partial)
```
winRate: Float
avgDuration: Float
firstBloodRate: Float
firstTowerRate: Float
avgKills: Float
avgDeaths: Float
avgAssists: Float
mapsPlayed: Int!
```

---

## Key Relationships

```
Search -----> Players, Teams, Tournaments (by name)
                |         |          |
             Player     Team     Tournament
             .stats     .players    .matches -> Match
             .team      .recentMatches       .teams
             .recentMaps .cs2TeamStatistics  .prizePool
                        .dota2TeamStatistics .stages
                                             .winnerTeam

Match -----> teams [Team], maps [GameMap], matchScore, tournament
GameMap ---> teamMapResults, mapScore, rounds, cs2Map

matchesHead2Head(team1Id, team2Id) -----> MatchPage (historical H2H)
```

---

## Important Notes

1. **Most queries require `sport` param** (except `search`, `teams`, `leaderboard`, `cs2MapStatistics`) — use `cs2` or `DOTA_2`
2. **Entities are ID-based** — to look up by name, use `search(query)` first to resolve IDs
3. **Pagination** uses cursor-based model: `{ cursor: ID, limit: Int }`
4. **DateRange** accepts ISO date strings: `{ from: "2024-01-01", until: "2024-12-31" }`
5. **PlayerStats is a union** — must use `... on CS2PlayerStats` or `... on Dota2PlayerStats` fragments
6. **Sport enum has duplicates**: `DOTA_2` and `dota2` both exist — test which one works per query
7. **No player roles for CS2** — the PlayerRole enum only has Dota2 and LoL roles
