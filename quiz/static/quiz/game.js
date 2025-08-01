// Game WebSocket client: receives questions, handles timer & answers

document.addEventListener('DOMContentLoaded', () => {
  const username = sessionStorage.getItem('quiz_username');
  
  const questionEl = document.getElementById('question-text');
  const optionsEl  = document.getElementById('options-container');
  const timerEl    = document.getElementById('timer');
  
  let countdownInterval;
  let lobbySocket;

  // Setup WebSocket connection
  const wsScheme = window.location.protocol === 'https:' ? 'wss' : 'ws';
  const gameSocket = new WebSocket(
    `${wsScheme}://${window.location.host}/ws/game/`
  );

  gameSocket.onopen = () => {
    // Join game room
    gameSocket.send(JSON.stringify({
      type: 'join',
      username: username
    }));
  };

  gameSocket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    switch (data.type) {
      case 'question':
        displayQuestion(data);
        break;
      case 'timer':
        startTimer(data.seconds);
        break;
      case 'show_scores':
        renderScores(data.scores);
        break;
      default:
        console.warn('Unknown message type:', data.type);
    }
  };

  function displayQuestion(data) {
    // Clear previous
    clearInterval(countdownInterval);
    optionsEl.innerHTML = '';

    // Show text
    questionEl.textContent = data.question;

    // Create buttons for each option
    data.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn btn';
      btn.textContent = opt;
      btn.dataset.index = idx;
      btn.addEventListener('click', sendAnswer);
      optionsEl.appendChild(btn);
    });
  }

  function startTimer(seconds) {
    clearInterval(countdownInterval);
    timerEl.textContent = seconds;

    let remaining = seconds;
    countdownInterval = setInterval(() => {
      remaining -= 1;
      timerEl.textContent = remaining;
      if (remaining <= 0) {
        clearInterval(countdownInterval);
        disableOptions();
        // Auto-submit no-answer
        gameSocket.send(JSON.stringify({
          type: 'answer',
          username: username,
          answer: null
        }));
      }
    }, 1000);
  }

  function sendAnswer(e) {
    disableOptions();
    clearInterval(countdownInterval);

    const choice = e.currentTarget.dataset.index;
    gameSocket.send(JSON.stringify({
      type: 'answer',
      username: username,
      answer: parseInt(choice, 10)
    }));
  }

  function disableOptions() {
    document.querySelectorAll('.option-btn').forEach(btn => {
      btn.classList.add('disabled');
    });
  }

  function renderScores(scores) {
    // Replace page with score table
    document.body.innerHTML = `
      <div class="container mt-5">
        <h2 class="text-center mb-4">Sonuçlar</h2>
        <table class="table table-striped">
          <thead>
            <tr>
              <th>Kullanıcı</th>
              <th>Doğru</th>
              <th>Yanlış</th>
            </tr>
          </thead>
          <tbody>
            ${scores.map(s => `
              <tr>
                <td>${s.username}</td>
                <td>${s.correct}</td>
                <td>${s.incorrect}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  gameSocket.onclose = () => {
    console.warn('Game socket closed');
  };
});
