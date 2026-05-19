const socket = io();

const chatForm = document.getElementById('chat-form');
const chatMessages = document.getElementById('chat-messages');
const roomName = document.getElementById('room-name');
const userList = document.getElementById('users');
const joinForm = document.getElementById('join-form');
const joinContainer = document.getElementById('join-container');
const chatContainer = document.querySelector('.chat-container');
const leaveBtn = document.getElementById('leave-btn');
const msgInput = document.getElementById('msg');
const typingIndicator = document.getElementById('typing-indicator');

let username = '';
let room = '';
let typingTimer = null;

joinForm.addEventListener('submit', (e) => {
  e.preventDefault();

  username = e.target.elements.username.value.trim();
  room = e.target.elements.room.value;

  if (!username) return;

  joinContainer.style.display = 'none';
  chatContainer.style.display = 'block';

  socket.emit('joinRoom', {
    username,
    room
  });
});

leaveBtn.addEventListener('click', () => {
  socket.emit('leaveRoom');

  chatContainer.style.display = 'none';
  joinContainer.style.display = 'block';

  chatMessages.innerHTML = '';
  userList.innerHTML = '';
  roomName.innerText = '';
  typingIndicator.innerText = '';
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const msg = e.target.elements.msg.value.trim();

  if (!msg) return;

  socket.emit('chatMessage', msg);

  e.target.elements.msg.value = '';
  e.target.elements.msg.focus();

  socket.emit('stopTyping');
});

msgInput.addEventListener('input', () => {
  socket.emit('typing');

  clearTimeout(typingTimer);

  typingTimer = setTimeout(() => {
    socket.emit('stopTyping');
  }, 1000);
});

function outputMessage(message) {
  const div = document.createElement('div');

  div.classList.add('message');

  if (message.isPrivate) {
    div.classList.add('private-message');
  }

  if (message.username === 'Système') {
    div.classList.add('system-message');
  }

  div.innerHTML = `
    <p class="meta">${message.username} <span>${message.time}</span></p>
    <p class="text">${message.text}</p>
  `;

  chatMessages.appendChild(div);

  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateRoomName(room) {
  roomName.innerText = `Salon: ${room}`;
}

function updateUserList(users) {
  userList.innerHTML = users
    .map((user) => `<li>${user.username}</li>`)
    .join('');
}

socket.on('message', (message) => {
  outputMessage(message);
});

socket.on('roomUsers', ({ room, users }) => {
  updateRoomName(room);
  updateUserList(users);
});

socket.on('userTyping', (name) => {
  typingIndicator.innerText = `${name} est en train d'écrire...`;
});

socket.on('userStopTyping', () => {
  typingIndicator.innerText = '';
});

socket.on('connect_error', (error) => {
  console.error('Erreur de connexion:', error);
  alert('Erreur de connexion au serveur.');
});