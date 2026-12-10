import * as migration_20261210_115102_initial from './20261210_115102_initial';

export const migrations = [
  {
    up: migration_20261210_115102_initial.up,
    down: migration_20261210_115102_initial.down,
    name: '20261210_115102_initial'
  },
];
