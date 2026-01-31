// Realistic Partner Data with Unsplash Images
const partners = [
  // ADULTS
  { id: 1, name: 'Emma', age: 28, gender: 'female', sport: 'badminton', level: 'Intermediate', location: 'West', category: 'adult', image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=600&h=800&fit=crop', bio: 'Love playing badminton! Looking for a consistent partner to improve my game.' },
  { id: 2, name: 'James', age: 32, gender: 'male', sport: 'football', level: 'Advanced', location: 'North', category: 'adult', image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=800&fit=crop', bio: 'Passionate about football, played semi-professionally. Looking for friendly matches.' },
  { id: 3, name: 'Sarah', age: 25, gender: 'female', sport: 'table-tennis', level: 'Beginner', location: 'Central', category: 'adult', image: 'https://images.unsplash.com/photo-1534158914592-062992fbe900?w=600&h=800&fit=crop', bio: 'Just started table tennis! Patient partners wanted.' },
  { id: 4, name: 'Mike', age: 35, gender: 'male', sport: 'squash', level: 'Intermediate', location: 'West', category: 'adult', image: 'https://images.unsplash.com/photo-1628178652909-7814fb619586?w=600&h=800&fit=crop', bio: 'Squash enthusiast looking for competitive matches at Campbell Park.' },
  { id: 5, name: 'Lucy', age: 27, gender: 'female', sport: 'badminton', level: 'Advanced', location: 'South', category: 'adult', image: 'https://images.unsplash.com/photo-1521537634581-0dced2fee2ef?w=600&h=800&fit=crop', bio: 'Former county player. Seeking challenging matches.' },

  // KIDS
  { id: 21, name: 'Leo', age: 8, gender: 'male', sport: 'football', level: 'Beginner', location: 'West', category: 'kid', image: 'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=600&h=800&fit=crop', bio: 'Leo loves football! Looking for other kids to play.' },
  { id: 22, name: 'Mia', age: 7, gender: 'female', sport: 'badminton', level: 'Beginner', location: 'North', category: 'kid', image: 'https://images.unsplash.com/photo-1611003228941-98a5216802ff?w=600&h=800&fit=crop', bio: 'Mia is learning badminton. Great for a weekend playdate!' },
  { id: 23, name: 'Noah', age: 10, gender: 'male', sport: 'table-tennis', level: 'Intermediate', location: 'Central', category: 'kid', image: 'https://images.unsplash.com/photo-1555066932-e78dd8fb47bb?w=600&h=800&fit=crop', bio: 'Noah is surprisingly good at table tennis! Practice buddy needed.' },
];

// App State
const state = {
  currentView: 'mainView',
  mode: 'adult',
  sport: 'all',
  cardIndex: 0,
  matches: [], // List of matched partner objects
  chats: {},   // Messages indexed by partner ID
};

// DOM Cache
const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item');
const cardStack = document.getElementById('cardStack');
const matchModal = document.getElementById('matchModal');
const chatList = document.getElementById('chatList');
const chatScreen = document.getElementById('chatScreen');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendMessageBtn = document.getElementById('sendMessageBtn');

// Initialize
function init() {
  updateTime();
  setInterval(updateTime, 1000 * 60);
  renderCards();
  setupEventListeners();
}

function updateTime() {
  const now = new Date();
  document.getElementById('currentTime').textContent =
    `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function setupEventListeners() {
  // Navigation
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      if (item.dataset.view) switchView(item.dataset.view);
    });
  });

  // Mode Toggles
  document.getElementById('modeAdult').onclick = () => setMode('adult');
  document.getElementById('modeKids').onclick = () => setMode('kid');

  // Sport Filters
  document.querySelectorAll('.sport-chip').forEach(chip => {
    chip.onclick = () => {
      document.querySelectorAll('.sport-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.sport = chip.dataset.sport;
      resetSwipe();
    };
  });

  // Modal Buttons
  document.getElementById('closeMatchBtn').onclick = () => matchModal.classList.remove('show');
  document.getElementById('startChatBtn').onclick = () => {
    matchModal.classList.remove('show');
    openChat(state.matches[state.matches.length - 1]);
  };

  // Chat Interactions
  document.getElementById('closeChatBtn').onclick = () => switchView('chatListView');
  sendMessageBtn.onclick = handleSend;
  chatInput.onkeypress = (e) => { if (e.key === 'Enter') handleSend(); };
}

function setMode(mode) {
  state.mode = mode;
  document.getElementById('modeAdult').classList.toggle('active', mode === 'adult');
  document.getElementById('modeKids').classList.toggle('active', mode === 'kid');
  resetSwipe();
}

function switchView(viewId) {
  views.forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');
  state.currentView = viewId;

  // Update nav UI
  navItems.forEach(n => {
    n.classList.toggle('active', n.dataset.view === viewId);
  });

  if (viewId === 'chatListView') renderChatList();
}

function resetSwipe() {
  state.cardIndex = 0;
  renderCards();
}

// Swipe / Card Logic
function renderCards() {
  const filtered = partners.filter(p => p.category === state.mode && (state.sport === 'all' || p.sport === state.sport));
  cardStack.innerHTML = '';

  if (state.cardIndex >= filtered.length) {
    cardStack.innerHTML = `<div class="empty-state"><h3>No more people</h3><p>Try different filters!</p></div>`;
    return;
  }

  const batch = filtered.slice(state.cardIndex, state.cardIndex + 3);
  batch.reverse().forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'partner-card';
    card.style.zIndex = batch.length - i;
    card.style.transform = `scale(${1 - i * 0.05}) translateY(${i * 10}px)`;

    card.innerHTML = `
      <div class="card-image-container">
        <img src="${p.image}" alt="${p.name}">
        <div class="card-details-mobile">
          <div class="mobile-name">${p.name}, ${p.age}</div>
          <div class="mobile-info">${p.level} • ${p.sport}</div>
        </div>
      </div>
      <div class="card-actions-overlay">
        <button class="fab fab-skip" onclick="handleSwipeAction(false)">
          <span class="material-icons">close</span>
        </button>
        <button class="fab fab-match" onclick="handleSwipeAction(true)">
          <span class="material-icons">favorite</span>
        </button>
      </div>
    `;
    cardStack.appendChild(card);
  });
}

function handleSwipeAction(isMatch) {
  const filtered = partners.filter(p => p.category === state.mode && (state.sport === 'all' || p.sport === state.sport));
  const partner = filtered[state.cardIndex];
  const card = cardStack.lastElementChild;

  card.classList.add(isMatch ? 'swipe-right' : 'swipe-left');

  setTimeout(() => {
    if (isMatch) triggerMatch(partner);
    state.cardIndex++;
    renderCards();
  }, 500);
}

function triggerMatch(partner) {
  state.matches.push(partner);
  document.getElementById('matchedName').textContent = partner.name;
  document.getElementById('matchedAvatar').style.backgroundImage = `url(${partner.image})`;
  matchModal.classList.add('show');

  // Init chat
  if (!state.chats[partner.id]) {
    state.chats[partner.id] = [
      { sender: 'partner', text: `Hey! I saw we matched for ${partner.sport}. When are you free to play?` }
    ];
  }
}

// Chat Rendering
function renderChatList() {
  chatList.innerHTML = '';
  if (state.matches.length === 0) {
    chatList.innerHTML = '<div style="padding:40px; text-align:center; opacity:0.5;">No matches yet. Keep swiping!</div>';
    return;
  }

  state.matches.forEach(m => {
    const lastMsg = state.chats[m.id][state.chats[m.id].length - 1];
    const item = document.createElement('div');
    item.className = 'chat-item';
    item.innerHTML = `
      <img src="${m.image}" class="chat-avatar">
      <div class="chat-info">
        <div class="chat-row">
          <span class="chat-name">${m.name}</span>
          <span class="chat-time">Now</span>
        </div>
        <div class="chat-preview">${lastMsg.text}</div>
      </div>
    `;
    item.onclick = () => openChat(m);
    chatList.appendChild(item);
  });
}

function openChat(partner) {
  switchView('chatScreen');
  document.getElementById('chatUserName').textContent = partner.name;
  document.getElementById('chatUserAvatar').style.backgroundImage = `url(${partner.image})`;
  state.activeChatPartner = partner;
  renderMessages();
}

function renderMessages() {
  chatMessages.innerHTML = '';
  const msgs = state.chats[state.activeChatPartner.id];
  msgs.forEach(m => {
    const div = document.createElement('div');
    div.className = `message msg-${m.sender}`;
    div.textContent = m.text;
    chatMessages.appendChild(div);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function handleSend() {
  const text = chatInput.value.trim();
  if (!text) return;

  state.chats[state.activeChatPartner.id].push({ sender: 'user', text });
  chatInput.value = '';
  renderMessages();

  // Simulated reply
  setTimeout(() => {
    state.chats[state.activeChatPartner.id].push({
      sender: 'partner',
      text: "That sounds great! I checked Shenley Leisure Centre, they have courts on Wednesday evening. Does that work for you?"
    });
    renderMessages();
  }, 1500);
}

init();
