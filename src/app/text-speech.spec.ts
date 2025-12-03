import { TestBed } from '@angular/core/testing';

import { TextSpeech } from './text-speech';

describe('TextSpeech', () => {
  let service: TextSpeech;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TextSpeech);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
