export interface SearchEntityArgs {
  query: string;
  sport?: string;
}

export interface GetPlayerArgs {
  player_id: string;
  sport: string;
}

export interface GetTeamArgs {
  team_id: string;
  sport?: string;
}

export interface GetMatchArgs {
  match_id: string;
  sport: string;
}

export interface SearchMatchesArgs {
  sport: string;
  team_ids?: string[];
  tournament_ids?: string[];
  statuses?: string[];
  tiers?: string[];
  date_from?: string;
  date_until?: string;
  limit?: number;
}

export interface GetHeadToHeadArgs {
  team1_id: string;
  team2_id: string;
  limit?: number;
}

export interface GetTournamentArgs {
  tournament_id: string;
  sport: string;
}

export interface SearchTournamentsArgs {
  sport?: string;
  statuses?: string[];
  tiers?: string[];
  date_from?: string;
  date_until?: string;
  limit?: number;
}

export interface GetCs2TeamMapsArgs {
  team_id: string;
}

export interface GetHeroMetaArgs {
  sport?: string;
}
