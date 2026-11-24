import { Command, CommandResult } from './types';
import { systemStore } from '@/store/useSystemStore';
import { resolvePageAlias } from '@/lib/navigation';

/**
 * COMMAND_REGISTRY
 * The single source of truth for all public terminal actions. There are no
 * admin commands: the admin is reached only through its own sign-in at /admin.
 */
export const COMMAND_REGISTRY: Record<string, Command> = {
  // --- SYSTEM COMMANDS ---
  
  help: {
    name: 'help',
    description: 'LIST ALL AVAILABLE SYSTEM COMMANDS',
    accessLevel: 'public',
    execute: () => {
      const commands = Object.values(COMMAND_REGISTRY).filter(c => !c.hidden);
      return {
        outputs: [
          { text: '[SYSTEM] AVAILABLE_COMMANDS:', type: 'SYSTEM' },
          ...commands.map(c => ({
            text: `  ${c.name.toUpperCase().padEnd(12)} → ${c.description}`,
            type: 'INFO' as const
          }))
        ]
      };
    }
  },

  status: {
    name: 'status',
    description: 'SHOW THIS SESSION: PAGE, MODE, TIME, HANDLE',
    accessLevel: 'public',
    execute: (args, context) => {
      const state = systemStore.getState();
      const isAnomaly = context.systemMode === 'ANOMALY';
      
      return {
        outputs: [
          // Real values only: the current page, the site mode, time on site and the game handle.
          { text: `[SYSTEM] MODE:     ${isAnomaly ? 'ANOMALY (PAGE NOT FOUND)' : 'NORMAL'}`, type: isAnomaly ? 'WARNING' : 'SUCCESS' },
          { text: `[SYSTEM] PAGE:     ${context.pathname}`, type: 'INFO' },
          { text: `[SYSTEM] SESSION:  ${systemStore.getUptime()}S SINCE THIS TAB OPENED THE SITE`, type: 'INFO' },
          { text: `[SYSTEM] HANDLE:   ${state.playerName || 'NOT SET'}`, type: 'INFO' },
          { text: '[SYSTEM] LIVE BROWSER READINGS: LAB → DIAGNOSTICS', type: 'SYSTEM' }
        ]
      };
    }
  },

  fix: {
    name: 'fix',
    description: 'ATTEMPT SYSTEM RECOVERY (ANOMALY MODE ONLY)',
    accessLevel: 'public',
    execute: (args, context) => {
      if (context.systemMode !== 'ANOMALY') {
        return {
          outputs: [{ text: '[SYSTEM] NOTHING TO FIX: THIS PAGE LOADED NORMALLY. FIX ONLY APPLIES ON A NOT-FOUND PAGE.', type: 'INFO' }]
        };
      }
      return {
        outputs: [
          { text: '[SYSTEM] INITIATING RECOVERY...', type: 'ACTION' },
          { text: '[SYSTEM] SCANNING CORE MODULES...', type: 'INFO' },
          { text: '[SYSTEM] ANALYZING MEMORY BLOCKS...', type: 'INFO' }
        ],
        action: 'terminal_reset'
      };
    }
  },

  home: {
    name: 'home',
    description: 'OPEN THE HOME PAGE',
    accessLevel: 'public',
    execute: () => ({
      outputs: [{ text: '[SYSTEM] FORCING NAVIGATION TO HOME...', type: 'ACTION' }],
      action: 'navigate',
      data: '/'
    })
  },

  // Direct page commands (same targets as the navigation and `go <page>`).
  ...Object.fromEntries(
    (['work', 'about', 'contact', 'lab'] as const).map((page) => [
      page,
      {
        name: page,
        description: `OPEN THE ${page.toUpperCase()} PAGE`,
        accessLevel: 'public' as const,
        execute: () => ({
          outputs: [{ text: `[SYSTEM] OPENING /${page}`, type: 'ACTION' as const }],
          action: 'navigate' as const,
          data: `/${page}`,
        }),
      } satisfies Command,
    ]),
  ),

  go: {
    name: 'go',
    description: 'OPEN A PAGE [HOME|WORK|ABOUT|CONTACT|LAB]',
    accessLevel: 'public',
    execute: (args) => {
      const target = resolvePageAlias(args[0] ?? '');
      if (!target) {
        return {
          outputs: [
            { text: '[ERROR] UNKNOWN_PAGE', type: 'ERROR' },
            { text: '[SYSTEM] USAGE: GO [HOME|WORK|ABOUT|CONTACT|LAB]', type: 'INFO' },
          ],
        };
      }
      return { outputs: [{ text: `[SYSTEM] OPENING ${target}`, type: 'ACTION' }], action: 'navigate', data: target };
    },
  },

  clear: {
    name: 'clear',
    description: 'CLEAR TERMINAL BUFFER',
    accessLevel: 'public',
    aliases: ['cls'],
    execute: () => ({
      outputs: [],
      action: 'clear'
    })
  },

  // --- GAME COMMANDS ---

  play: {
    name: 'play',
    description: 'LAUNCH GAME MODULE [SNAKE|PONG|RUNNER|MEMORY]',
    accessLevel: 'public',
    execute: (args) => {
      const game = args[0]?.toLowerCase();
      const validGames = ['snake', 'pong', 'runner', 'memory'];
      
      if (!game || !validGames.includes(game)) {
        return {
          outputs: [
            { text: '[ERROR] INVALID_GAME', type: 'ERROR' },
            { text: '[SYSTEM] USAGE: PLAY [SNAKE|PONG|RUNNER|MEMORY]', type: 'INFO' }
          ]
        };
      }

      return {
        outputs: [
          { text: `[GAME] LAUNCHING_${game.toUpperCase()}...`, type: 'SUCCESS' }
        ],
        action: 'game',
        data: game
      };
    }
  },

  leaderboard: {
    name: 'leaderboard',
    description: 'VIEW HIGH SCORES [SNAKE|PONG|RUNNER|MEMORY]',
    accessLevel: 'public',
    aliases: ['scores', 'lb'],
    execute: (args) => {
      const game = args[0]?.toLowerCase();
      const validGames = ['snake', 'pong', 'runner', 'memory'];

      if (!game || !validGames.includes(game)) {
        return {
          outputs: [
            { text: '[ERROR] SPECIFY A GAME', type: 'ERROR' },
            { text: '[SYSTEM] USAGE: LEADERBOARD [SNAKE|PONG|RUNNER|MEMORY]', type: 'INFO' }
          ]
        };
      }

      return {
        outputs: [
          { text: `[DB] FETCHING_SCORES — ${game.toUpperCase()}...`, type: 'SUCCESS' }
        ],
        action: 'leaderboard',
        data: game
      };
    }
  }
};

