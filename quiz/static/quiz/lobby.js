// quiz/static/quiz/lobby.js

document.addEventListener('DOMContentLoaded', () => {
  const playerList = document.getElementById('players');
  const joinBtn    = document.getElementById('join-btn');
  const startBtn   = document.getElementById('start-btn');

  // 1) Session ID'i önce URL'den yakalayalım:
  const pathParts = location.pathname.split('/').filter(p => p);
  // URL örn: /lobby/1/  → ['lobby','1']
  const SESSION_ID = pathParts[pathParts.length - 1];

  // 2) Host adını da URL'den geliyorsa global bir değişkenden, yoksa boş bırakın:
  //    (Eğer lobby.html'de window.HOST_NAME tanımladıysanız o da kullanılabilir.)
  const HOST_NAME = window.HOST_NAME || null;

  // 3) Kullanıcı adı
  let username = sessionStorage.getItem('quiz_username');
  if (!username) {
    username = prompt('Adınızı girin:');
    sessionStorage.setItem('quiz_username', username);
  }

  // 4) Eğer ben host isem Start butonunu hemen aç
  if (username === HOST_NAME) {
    startBtn.disabled = false;
  }

  // 5) WebSocket URL oluştur
  const wsScheme = location.protocol === 'https:' ? 'wss' : 'ws';
  const wsUrl    = `${wsScheme}://${location.host}/ws/lobby/${SESSION_ID}/`;
  const socket   = new WebSocket(wsUrl);
  console.log('Lobi WS açılıyor:', wsUrl);

  socket.onopen = () => {
    console.log('WS bağlandı');
    joinBtn.disabled = false;

    // Host ise otomatik katıl
    if (username === HOST_NAME) {
      socket.send(JSON.stringify({ action: 'join', name: username }));
      joinBtn.disabled = true;
    }
  };

  socket.onmessage = e => {
    const data = JSON.parse(e.data);

    if (data.event === 'lobby_update') {
      playerList.innerHTML = '';
      data.players.forEach(name => {
        const li = document.createElement('li');
        li.classList.add('list-group-item');
        li.textContent = name;
        playerList.appendChild(li);
      });
      if (username === data.host) {
        startBtn.disabled = false;
      }
    }

    if (data.event === 'start_game') {
      window.location.href = `/game/${SESSION_ID}/`;
    }
  };

  socket.onerror = err => {
    console.error('WebSocket error:', err);
  };

  socket.onclose = () => {
    console.warn('WS kapandı');
  };

  joinBtn.addEventListener('click', () => {
    socket.send(JSON.stringify({ action: 'join', name: username }));
    joinBtn.disabled = true;
  });

  startBtn.addEventListener('click', () => {
    socket.send(JSON.stringify({ action: 'start', name: username }));
    startBtn.disabled = true;
  });
});
