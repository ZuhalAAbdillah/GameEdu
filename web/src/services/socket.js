import { io } from 'socket.io-client';
import { PAKAI_DUMMY } from './api.js';

const URL_API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const EVENT_ARENA = {
  ROOM_JOIN: 'room:join',
  PLAYER_JOINED: 'room:player-joined',
  GAME_START: 'game:start',
  QUESTION_SHOW: 'question:show',
  ANSWER_SUBMIT: 'answer:submit',
  ANSWER_COUNT: 'answer:count',
  ANSWER_REVEAL: 'answer:reveal',
  ANSWER_RESULT: 'answer:result',
  LEADERBOARD_UPDATE: 'leaderboard:update',
  SAWAH_PICK: 'sawah:pick',
  SAWAH_UPDATE: 'sawah:update',
  QUESTION_NEXT: 'question:next',
  GAME_END: 'game:end',
  ROOM_SYNC: 'room:sync',
};

export function hubungkanRoomRealtime(kodeRoom, peran = 'guru', onSync = null) {
  if (PAKAI_DUMMY || !kodeRoom) {
    return () => {};
  }

  const kunciToken = peran === 'siswa' ? 'dolan_token_siswa_v1' : 'dolan_token_v1';
  const token = localStorage.getItem(kunciToken);
  if (!token) return () => {};

  const socket = io(URL_API, {
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
  });

  const picuSync = () => {
    if (typeof onSync === 'function') onSync();
  };

  socket.on('connect', () => {
    socket.emit(EVENT_ARENA.ROOM_JOIN, { kodeRoom, token });
  });

  socket.on(EVENT_ARENA.ROOM_SYNC, picuSync);
  socket.on(EVENT_ARENA.PLAYER_JOINED, picuSync);
  socket.on(EVENT_ARENA.GAME_START, picuSync);
  socket.on(EVENT_ARENA.QUESTION_SHOW, picuSync);
  socket.on(EVENT_ARENA.ANSWER_COUNT, picuSync);
  socket.on(EVENT_ARENA.ANSWER_REVEAL, picuSync);
  socket.on(EVENT_ARENA.LEADERBOARD_UPDATE, picuSync);
  socket.on(EVENT_ARENA.SAWAH_UPDATE, picuSync);
  socket.on(EVENT_ARENA.GAME_END, picuSync);

  return () => {
    socket.disconnect();
  };
}

export function infoKoneksiRealtime() {
  return {
    url: URL_API,
    aktif: !PAKAI_DUMMY,
  };
}
