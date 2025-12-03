import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TextSpeech {
  private socket: Socket;

  constructor() {
    this.socket = io('http://localhost:8080');
  }

  // text to backend
  sendText(text: string) {
    this.socket.emit('tts', text);
  }

  //  TTS results
  onResult(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('tts-result', data => {
        observer.next(data);
      });
    });
  }
}
