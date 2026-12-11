import { TestBed } from '@angular/core/testing';
import { SettingsManager } from './settings-manager';

describe('SettingsManager', () => {
  let service: SettingsManager;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SettingsManager);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
