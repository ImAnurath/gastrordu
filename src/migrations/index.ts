import * as migration_20261210_115102_initial from './20261210_115102_initial';
import * as migration_20261210_190206_wave1_redirects from './20261210_190206_wave1_redirects';
import * as migration_20261210_192401_wave1_error_reports from './20261210_192401_wave1_error_reports';
import * as migration_20261210_195421_wave1_media_blur from './20261210_195421_wave1_media_blur';
import * as migration_20261213_180436_storage_object_key from './20261213_180436_storage_object_key';

export const migrations = [
  {
    up: migration_20261210_115102_initial.up,
    down: migration_20261210_115102_initial.down,
    name: '20261210_115102_initial',
  },
  {
    up: migration_20261210_190206_wave1_redirects.up,
    down: migration_20261210_190206_wave1_redirects.down,
    name: '20261210_190206_wave1_redirects',
  },
  {
    up: migration_20261210_192401_wave1_error_reports.up,
    down: migration_20261210_192401_wave1_error_reports.down,
    name: '20261210_192401_wave1_error_reports',
  },
  {
    up: migration_20261210_195421_wave1_media_blur.up,
    down: migration_20261210_195421_wave1_media_blur.down,
    name: '20261210_195421_wave1_media_blur',
  },
  {
    up: migration_20261213_180436_storage_object_key.up,
    down: migration_20261213_180436_storage_object_key.down,
    name: '20261213_180436_storage_object_key'
  },
];
