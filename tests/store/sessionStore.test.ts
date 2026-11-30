import { getRepository } from '../../src/database';
import { generatePuzzle, type Puzzle } from '../../src/engine';
import { createGame } from '../../src/game/rules';
import { flushSaves, useSessionStore } from '../../src/store/sessionStore';
import type { Game } from '../../src/game/model';

jest.mock('../../src/database', () => ({ getRepository: jest.fn() }));
jest.mock('../../src/engine', () => ({
  ...jest.requireActual('../../src/engine'),
  generatePuzzle: jest.fn(),
}));

const puzzle: Puzzle = {
  puzzle: Array.from('530070000600195000098000060800060003400803001700020006060000280000419005000080079', Number),
  solution: Array.from('534678912672195348198342567859761423426853791713924856961537284287419635345286179', Number),
  difficulty: 'easy',
};
const saved = new Map<string, Game>();

beforeEach(() => {
  jest.useFakeTimers({ now: 1000 });
  saved.clear();
  jest.mocked(getRepository).mockResolvedValue({
    saveGame: async (game) => { saved.set(game.id, game); },
    getGame: async (id) => saved.get(id) ?? null,
    getDaily: async (date) => [...saved.values()].find((game) => game.dailyDate === date) ?? null,
    getLatestActive: async () => [...saved.values()].find((game) => game.status === 'playing') ?? null,
    saveSettings: async () => {},
    getSettings: async () => useSessionStore.getInitialState().settings,
    getStatistics: jest.fn(),
    resetStatistics: async () => {},
  });
  jest.mocked(generatePuzzle).mockReset().mockResolvedValue(puzzle);
  useSessionStore.setState(useSessionStore.getInitialState(), true);
  const game = createGame(puzzle, { id: 'original', now: 1000 });
  saved.set(game.id, game);
  useSessionStore.setState({ ready: true, game, latestActive: game });
  useSessionStore.getState().setFocused(true);
});

afterEach(async () => {
  useSessionStore.getState().setFocused(false);
  await flushSaves();
  jest.useRealTimers();
});

test('saves the last active interval before replacing a game', async () => {
  jest.advanceTimersByTime(750);
  await useSessionStore.getState().startClassic('easy');
  await flushSaves();

  expect(saved.get('original')?.elapsedMs).toBe(750);
  expect(useSessionStore.getState().game?.elapsedMs).toBe(0);
  expect(useSessionStore.getState().startedAt).not.toBeNull();
});

test('continuing the current game retains its uncheckpointed time', async () => {
  jest.advanceTimersByTime(750);
  expect(useSessionStore.getState().continueGame()).toBe(true);
  useSessionStore.getState().setFocused(false);
  await flushSaves();

  expect(useSessionStore.getState().game?.elapsedMs).toBe(750);
  expect(saved.get('original')?.elapsedMs).toBe(750);
});

test('excludes generation time and resumes the original clock after a failed start', async () => {
  let rejectGeneration!: (error: Error) => void;
  jest.mocked(generatePuzzle).mockImplementation(() => new Promise((_, reject) => {
    rejectGeneration = reject;
  }));
  jest.advanceTimersByTime(750);
  const opening = useSessionStore.getState().startClassic('easy');
  // Wait for the save and generation boundaries without advancing the clock.
  await flushSaves();
  await Promise.resolve();
  await Promise.resolve();
  expect(generatePuzzle).toHaveBeenCalled();
  jest.advanceTimersByTime(5000);
  // Android focus events during generation must not restart the old clock.
  useSessionStore.getState().setWindowFocused(false);
  useSessionStore.getState().setWindowFocused(true);
  useSessionStore.getState().checkpoint();
  rejectGeneration(new Error('Generation failed'));
  await expect(opening).rejects.toThrow('Generation failed');
  jest.advanceTimersByTime(250);
  useSessionStore.getState().setFocused(false);
  await flushSaves();

  expect(useSessionStore.getState().busy).toBe(false);
  expect(useSessionStore.getState().game?.id).toBe('original');
  expect(saved.get('original')?.elapsedMs).toBe(1000);
});
