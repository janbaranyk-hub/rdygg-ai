export const SEARCH_ENTITY = `
  query SearchEntity($query: String!, $sport: Sport) {
    search(query: $query, sport: $sport) {
      query
      sport
      players {
        id
        nickname
        realName
        profilePicture
        team { id name }
      }
      teams {
        id
        name
        logo
      }
      tournaments {
        id
        name
      }
    }
  }
`;

export const GET_PLAYER = `
  query GetPlayer($id: ID!, $sport: Sport!) {
    player(id: $id, sport: $sport) {
      id
      nickname
      realName
      birthDate
      profilePicture
      country { name }
      role
      team { id name logo }
      stats {
        ... on CS2PlayerStats {
          kOverD
          hsPercentage
          adr
          kills
          deaths
          assists
          openingKills
          multikills
          awpKills
          enemiesFlashed
          flashAssists
          utilityDmg
          cs2KillParticipation: killParticipation
          cs2MapsPlayed: mapsPlayed
        }
        ... on Dota2PlayerStats {
          kda
          gpm
          xpm
          dota2KillParticipation: killParticipation
          dota2MapsPlayed: mapsPlayed
          creepsPerMinute
          deniesPerMinute
          heroDamagePerMinute
          heroHealingPerMinute
          wardsPlacedPerMap
          wardsDestroyedPerMap
          campsStackedPerMinute
          stunDurationPerMinute
          towerDamagePerMinute
        }
      }
      achievements { id name logo }
      mostPlayedHeroes {
        hero { id name }
        mapsPlayed
        mapWinRate
      }
      mostPlayedMaps { key name }
      teamHistory {
        team { id name }
        from
        to
      }
    }
  }
`;

export const GET_TEAM = `
  query GetTeam($id: ID!, $sport: Sport) {
    team(id: $id, sport: $sport) {
      id
      name
      logo
      mapWinRate
      players {
        id
        nickname
        role
        country { name }
      }
      tournamentsWon { id name }
      recentMatches {
        match {
          id
          startAt
          eventStatus
          winTeamId
          matchScore { teamId score }
          tournament { name }
        }
      }
      cs2TeamStatistics {
        sampleSize
        fields {
          mapWinrate { value }
          roundWinrate { value }
          CTSideWinrate { value }
          TSideWinrate { value }
          pistolSideWinrate { value }
          killsOverDeaths { value }
          adr { value }
          killsPerRound { value }
          deathsPerRound { value }
          openingKillsPerRound { value }
          awpKillsPerRound { value }
          headshots { value }
        }
      }
      dota2TeamStatistics {
        sampleSize
        fields {
          mapWinrate { value }
          kills { value }
          killsOverDeaths { value }
          gold { value }
          xp { value }
          heroDamage { value }
          firstBlood { value }
          firstTower { value }
        }
      }
      tournaments {
        tournament { id name }
        standings { rankFrom rankTo wins losses prize }
      }
    }
  }
`;

export const GET_MATCH = `
  query GetMatch($id: ID!, $sport: Sport!) {
    match(id: $id, sport: $sport) {
      id
      sport
      eventStatus
      type
      startAt
      endAt
      winTeamId
      twitchStreamUrl
      tournament { id name }
      teams { id name logo }
      matchScore { teamId score }
      mapDraft {
        id
        cs2Map { key name }
        team { id name }
        draftOrder
        type
      }
      maps {
        id
        order
        state
        winTeamId
        startAt
        endAt
        durationSeconds
        cs2Map { key name }
        mapScore { teamId score }
        isCurrent
      }
    }
  }
`;

export const SEARCH_MATCHES = `
  query SearchMatches(
    $sport: Sport!,
    $pagination: Pagination,
    $statuses: [EventStatus!],
    $tiers: [TournamentTier!],
    $teams: [ID!],
    $tournaments: [ID!],
    $startAt: DateRange
  ) {
    matches(
      sport: $sport,
      pagination: $pagination,
      statuses: $statuses,
      tiers: $tiers,
      teams: $teams,
      tournaments: $tournaments,
      startAt: $startAt
    ) {
      matches {
        id
        sport
        eventStatus
        type
        startAt
        winTeamId
        teams { id name }
        matchScore { teamId score }
        tournament { id name }
      }
      nextCursor
    }
  }
`;

export const HEAD_TO_HEAD = `
  query HeadToHead($team1Id: ID!, $team2Id: ID!, $pagination: Pagination!) {
    matchesHead2Head(
      team1Id: $team1Id,
      team2Id: $team2Id,
      pagination: $pagination
    ) {
      matches {
        id
        sport
        eventStatus
        type
        startAt
        winTeamId
        teams { id name }
        matchScore { teamId score }
        tournament { id name }
      }
      nextCursor
    }
  }
`;

export const GET_TOURNAMENT = `
  query GetTournament($id: ID!, $sport: Sport!) {
    tournament(id: $id, sport: $sport) {
      id
      name
      description
      tier
      organizer
      teamCount
      startAt
      endAt
      location
      eventStatus
      logo
      prizePool { amount currency }
      winnerTeam { id name }
      teams { id name logo }
      prizePoolDistribution {
        rankFrom
        rankTo
        prize
      }
    }
  }
`;

export const SEARCH_TOURNAMENTS = `
  query SearchTournaments(
    $sport: Sport,
    $pagination: Pagination,
    $statuses: [EventStatus!],
    $tiers: [TournamentTier!],
    $startAt: DateRange
  ) {
    tournaments(
      sport: $sport,
      pagination: $pagination,
      statuses: $statuses,
      tiers: $tiers,
      startAt: $startAt
    ) {
      tournaments {
        id
        name
        tier
        eventStatus
        startAt
        endAt
        teamCount
        prizePool { amount currency }
      }
      nextCursor
    }
  }
`;

export const CS2_MAP_META = `
  query CS2MapMeta {
    cs2MapStatistics {
      cs2Map { key name }
      fields {
        pickRate { value }
        banRate { value }
        conversionRate { value }
        ctSideWinrate { value }
        tSideWinrate { value }
      }
    }
  }
`;

export const CS2_TEAM_MAPS = `
  query CS2TeamMaps($teamId: ID!) {
    cs2MapTeamStatistics(teamId: $teamId) {
      cs2Map { key name }
      fields {
        pickRate { value }
        banRate { value }
        winRate { value }
        pistolRoundWinRate { value }
        ctSideWinrate { value }
        tSideWinrate { value }
      }
    }
  }
`;

export const HERO_META = `
  query HeroMeta($sport: Sport) {
    heroRates(sport: $sport) {
      winRate { heroName rate games maps }
      pickRate { heroName rate games maps }
      banRate { heroName rate games maps }
    }
  }
`;
