import { io } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

var socket = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true
    });
  }
  return socket;
}

export function joinKitchen(restaurantId) {
  var s = getSocket();
  s.emit('join_kitchen', restaurantId);
}

export function joinOrderTracking(orderId) {
  var s = getSocket();
  s.emit('join_order', orderId);
}

export default getSocket;