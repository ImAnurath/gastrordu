import * as migration_20261210_115102_initial from './20261210_115102_initial';
import * as migration_20261210_190206_wave1_redirects from './20261210_190206_wave1_redirects';

export const migrations = [
  {
    up: migration_20261210_115102_initial.up,
    down: migration_20261210_115102_initial.down,
    name: '20261210_115102_initial',
  },
  {
    up: migration_20261210_190206_wave1_redirects.up,
    down: migration_20261210_190206_wave1_redirects.down,
    name: '20261210_190206_wave1_redirects'
  },
];
