import { queryGraphQL } from "../services/graphql.js";
import * as queries from "../graphql/queries.js";
import type {
  SearchEntityArgs,
  GetPlayerArgs,
  GetTeamArgs,
  GetMatchArgs,
  SearchMatchesArgs,
  GetHeadToHeadArgs,
  GetTournamentArgs,
  SearchTournamentsArgs,
  GetCs2TeamMapsArgs,
  GetHeroMetaArgs,
} from "../types/index.js";

const toolHandlers: Record<
  string,
  (input: Record<string, unknown>) => Promise<unknown>
> = {
  async search_entity(input) {
    const args = input as unknown as SearchEntityArgs;
    return queryGraphQL(queries.SEARCH_ENTITY, {
      query: args.query,
      sport: args.sport ?? null,
    });
  },

  async get_player(input) {
    const args = input as unknown as GetPlayerArgs;
    return queryGraphQL(queries.GET_PLAYER, {
      id: args.player_id,
      sport: args.sport,
    });
  },

  async get_team(input) {
    const args = input as unknown as GetTeamArgs;
    return queryGraphQL(queries.GET_TEAM, {
      id: args.team_id,
      sport: args.sport ?? null,
    });
  },

  async get_match(input) {
    const args = input as unknown as GetMatchArgs;
    return queryGraphQL(queries.GET_MATCH, {
      id: args.match_id,
      sport: args.sport,
    });
  },

  async search_matches(input) {
    const args = input as unknown as SearchMatchesArgs;
    const limit = Math.min(args.limit ?? 10, 25);
    const variables: Record<string, unknown> = {
      sport: args.sport,
      pagination: { limit },
    };
    if (args.team_ids?.length) variables.teams = args.team_ids;
    if (args.tournament_ids?.length) variables.tournaments = args.tournament_ids;
    if (args.statuses?.length) variables.statuses = args.statuses;
    if (args.tiers?.length) variables.tiers = args.tiers;
    if (args.date_from || args.date_until) {
      variables.startAt = {
        from: args.date_from ?? null,
        until: args.date_until ?? null,
      };
    }
    return queryGraphQL(queries.SEARCH_MATCHES, variables);
  },

  async get_head_to_head(input) {
    const args = input as unknown as GetHeadToHeadArgs;
    return queryGraphQL(queries.HEAD_TO_HEAD, {
      team1Id: args.team1_id,
      team2Id: args.team2_id,
      pagination: { limit: Math.min(args.limit ?? 10, 25) },
    });
  },

  async get_tournament(input) {
    const args = input as unknown as GetTournamentArgs;
    return queryGraphQL(queries.GET_TOURNAMENT, {
      id: args.tournament_id,
      sport: args.sport,
    });
  },

  async search_tournaments(input) {
    const args = input as unknown as SearchTournamentsArgs;
    const limit = Math.min(args.limit ?? 10, 25);
    const variables: Record<string, unknown> = {
      pagination: { limit },
    };
    if (args.sport) variables.sport = args.sport;
    if (args.statuses?.length) variables.statuses = args.statuses;
    if (args.tiers?.length) variables.tiers = args.tiers;
    if (args.date_from || args.date_until) {
      variables.startAt = {
        from: args.date_from ?? null,
        until: args.date_until ?? null,
      };
    }
    return queryGraphQL(queries.SEARCH_TOURNAMENTS, variables);
  },

  async get_cs2_map_meta() {
    return queryGraphQL(queries.CS2_MAP_META);
  },

  async get_cs2_team_maps(input) {
    const args = input as unknown as GetCs2TeamMapsArgs;
    return queryGraphQL(queries.CS2_TEAM_MAPS, { teamId: args.team_id });
  },

  async get_hero_meta(input) {
    const args = input as unknown as GetHeroMetaArgs;
    return queryGraphQL(queries.HERO_META, { sport: args.sport ?? "DOTA_2" });
  },
};

export async function executeTool(
  name: string,
  input: Record<string, unknown>,
): Promise<string> {
  const handler = toolHandlers[name];
  if (!handler) {
    return JSON.stringify({ error: `Unknown tool: ${name}` });
  }
  try {
    const result = await handler(input);
    const json = JSON.stringify(result);
    // Truncate very large responses to keep context manageable
    if (json.length > 15_000) {
      return json.slice(0, 15_000) + '... [truncated, data too large — ask user to narrow their query]';
    }
    return json;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return JSON.stringify({ error: `Tool ${name} failed: ${message}` });
  }
}
