// Klien Socket.io untuk komunikasi sesi game realtime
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
};

export function infoKoneksiRealtime() {
  return {
    url: URL_API,
    aktif: false,
  };
}
