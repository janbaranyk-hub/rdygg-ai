import { SchemaType, type FunctionDeclaration } from "@google/generative-ai";

export const toolDefinitions: FunctionDeclaration[] = [
  {
    name: "search_entity",
    description:
      "Search for players, teams, or tournaments by name. Use this FIRST whenever the user mentions an entity by name to resolve its ID. Returns matching players, teams, and tournaments with their IDs. You need the ID to call other tools like get_player, get_team, etc.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: {
          type: SchemaType.STRING,
          description:
            "Search query — player nickname, team name, or tournament name",
        },
        sport: {
          type: SchemaType.STRING,
          description:
            "Filter by game. Use 'cs2' for Counter-Strike 2, 'DOTA_2' for Dota 2. Omit to search all games.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_player",
    description:
      "Get detailed player profile including stats, current team, achievements, and most played heroes/maps. Requires the player ID (use search_entity first to resolve name to ID).",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        player_id: {
          type: SchemaType.STRING,
          description: "The player's ID (obtained from search_entity)",
        },
        sport: {
          type: SchemaType.STRING,
          description: "The game — 'cs2' or 'DOTA_2'",
        },
      },
      required: ["player_id", "sport"],
    },
  },
  {
    name: "get_team",
    description:
      "Get detailed team info including roster, stats, recent matches, and tournament history. Requires team ID (use search_entity first).",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        team_id: {
          type: SchemaType.STRING,
          description: "The team's ID (obtained from search_entity)",
        },
        sport: {
          type: SchemaType.STRING,
          description:
            "The game — 'cs2' or 'DOTA_2'. Optional, omit if unsure.",
        },
      },
      required: ["team_id"],
    },
  },
  {
    name: "get_match",
    description:
      "Get full match details including scores, individual map results, map drafts (picks/bans), and team info. Requires match ID and sport.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        match_id: {
          type: SchemaType.STRING,
          description: "The match ID",
        },
        sport: {
          type: SchemaType.STRING,
          description: "The game — 'cs2' or 'DOTA_2'",
        },
      },
      required: ["match_id", "sport"],
    },
  },
  {
    name: "search_matches",
    description:
      "Search and filter matches by sport, team, tournament, status, tier, and date range. Use this to find recent or upcoming matches for a team or tournament. Returns a paginated list.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        sport: {
          type: SchemaType.STRING,
          description: "Required. The game to search — 'cs2' or 'DOTA_2'.",
        },
        team_ids: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Filter by team IDs",
        },
        tournament_ids: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Filter by tournament IDs",
        },
        statuses: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description:
            "Filter by match status: ONGOING, FINISHED, UPCOMING, CANCELLED",
        },
        tiers: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Filter by tournament tier: TIER_1, TIER_2, TIER_3",
        },
        date_from: {
          type: SchemaType.STRING,
          description: "Start date filter (ISO format, e.g. 2024-01-01)",
        },
        date_until: {
          type: SchemaType.STRING,
          description: "End date filter (ISO format, e.g. 2024-12-31)",
        },
        limit: {
          type: SchemaType.NUMBER,
          description: "Max results to return (default 10, max 25)",
        },
      },
      required: ["sport"],
    },
  },
  {
    name: "get_head_to_head",
    description:
      "Get historical head-to-head match record between two teams. Returns their past matches with scores. Requires both team IDs (use search_entity first to resolve names).",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        team1_id: {
          type: SchemaType.STRING,
          description: "First team's ID",
        },
        team2_id: {
          type: SchemaType.STRING,
          description: "Second team's ID",
        },
        limit: {
          type: SchemaType.NUMBER,
          description: "Max matches to return (default 10)",
        },
      },
      required: ["team1_id", "team2_id"],
    },
  },
  {
    name: "get_tournament",
    description:
      "Get detailed tournament info including teams, matches, prize pool, standings, stages, and winner. Requires tournament ID and sport.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        tournament_id: {
          type: SchemaType.STRING,
          description: "The tournament's ID",
        },
        sport: {
          type: SchemaType.STRING,
          description: "The game — 'cs2' or 'DOTA_2'",
        },
      },
      required: ["tournament_id", "sport"],
    },
  },
  {
    name: "search_tournaments",
    description:
      "Search and filter tournaments by sport, status, tier, and date range. Use to find ongoing, upcoming, or past tournaments.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        sport: {
          type: SchemaType.STRING,
          description: "Filter by game — 'cs2' or 'DOTA_2'. Omit to search all.",
        },
        statuses: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Filter by tournament status: ONGOING, FINISHED, UPCOMING, CANCELLED",
        },
        tiers: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.STRING },
          description: "Filter by tier: TIER_1, TIER_2, TIER_3",
        },
        date_from: {
          type: SchemaType.STRING,
          description: "Start date filter (ISO format)",
        },
        date_until: {
          type: SchemaType.STRING,
          description: "End date filter (ISO format)",
        },
        limit: {
          type: SchemaType.NUMBER,
          description: "Max results (default 10, max 25)",
        },
      },
    },
  },
  {
    name: "get_cs2_map_meta",
    description:
      "Get global CS2 map statistics: pick rates, ban rates, and win rates across all professional matches. No parameters needed.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_cs2_team_maps",
    description:
      "Get a specific team's CS2 map statistics: pick/ban/win rates and rounds won/lost per map. Requires team ID.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        team_id: {
          type: SchemaType.STRING,
          description: "The team's ID",
        },
      },
      required: ["team_id"],
    },
  },
  {
    name: "get_hero_meta",
    description:
      "Get Dota 2 hero meta statistics: pick rates, ban rates, win rates, and games played for each hero.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        sport: {
          type: SchemaType.STRING,
          description: "Should be DOTA_2",
        },
      },
    },
  },
];
