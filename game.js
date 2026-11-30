/**
 * Christmas Warm-up Game - Logic Controller
 * 5 scattered gift boxes in center area with custom names
 * 3 Questions (boxes 1, 3, 5) + 2 Direct Rewards from Teacher (boxes 2, 4)
 * Fixed scattered positions (no re-shuffling after open). Opened boxes vanish permanently.
 */

// Questions Data (Topic: Lưu trữ đám mây / Cloud Storage)
const QUESTIONS = [
  {
    id: 1,
    question: "Khi các thành viên trong nhóm cùng sửa một tệp Word rồi gửi qua lại cho nhau bằng tin nhắn thì các em sẽ gặp những khó khăn gì?",
    hint: "Tạo ra hàng loạt phiên bản tệp trùng lặp (KeHoach_1, KeHoach_chot, KeHoach_cuoi...), dễ nhầm lẫn và mất công tổng hợp lại nội dung của từng bạn."
  },
  {
    id: 2,
    question: "Khi làm việc nhóm thì việc phân công công việc trong một tệp văn bản, có những cách nào để chia sẻ văn bản này cho các thành viên trong nhóm?",
    hint: "<br>• Gửi tệp qua thư điện tử (email).<br>• Gửi tệp qua các ứng dụng nhắn tin mạng xã hội (Zalo, Messenger).<br>• Sao chép tệp bằng thiết bị nhớ ngoài (USB, ổ cứng di động).<br>• Sử dụng các dịch vụ lưu trữ và chia sẻ trực tuyến (Google Drive, OneDrive, Dropbox)."
  },
  {
    id: 3,
    question: "Khi điện thoại hay máy tính của em báo đầy bộ nhớ vì chứa quá nhiều hình ảnh, tài liệu, ngoài việc xóa bớt dữ liệu, em sẽ để dữ liệu ở đâu để lúc cần em có thể mở xem dễ dàng ?",
    hint: "Tải dữ liệu lên các dịch vụ lưu trữ trên Internet (như Google Drive, iCloud, OneDrive...) để giải phóng bộ nhớ máy."
  }
];

// 5 Custom Transparent PNG Gift Box Models
const BOX_IMAGES = [
  'assets/new_box_1.png',
  'assets/new_box_2.png',
  'assets/new_box_3.png',
  'assets/new_box_4.png',
  'assets/new_box_5.png'
];

// 5 Fixed Scattered Positioning Coordinates (Distributed in center screen, safe from Santa and Tree)
const SCATTERED_SLOTS = [
  { number: 1, name: 'Cạp nông', left: 31, top: 32 },
  { number: 2, name: 'Cạp nia', left: 60, top: 30 },
  { number: 3, name: 'Cạp-py-ba-ra', left: 46, top: 51 },
  { number: 4, name: 'Cạp luôn đề thi', left: 27, top: 70 },
  { number: 5, name: 'Cạp đất', left: 63, top: 69 }
];

class ChristmasGame {
  constructor() {
    this.boxes = [];
    this.answeredQuestionsCount = 0;
    this.totalOpenedCount = 0;
    this.currentOpenedBoxUid = null;
    this.initGame();
  }

  initGame() {
    this.answeredQuestionsCount = 0;
    this.totalOpenedCount = 0;
    this.currentOpenedBoxUid = null;

    // Cố định các câu hỏi và phần thưởng theo đúng yêu cầu:
    // 3 Hộp câu hỏi: 1, 3, 5
    // 2 Hộp nhận thưởng trực tiếp từ giáo viên: 2, 4
    const questionBoxesMap = {
      1: QUESTIONS[0],
      3: QUESTIONS[1],
      5: QUESTIONS[2]
    };

    const rewardData = {
      icon: '🎁',
      description: 'Quá hay! Em được nhận một phần quà :)))'
    };

    // Tạo 5 hộp quà với vị trí, hình ảnh, tên gọi và nội dung hoàn toàn cố định
    this.boxes = SCATTERED_SLOTS.map((slot) => {
      const isQuestion = questionBoxesMap.hasOwnProperty(slot.number);
      return {
        uid: 'box-' + slot.number,
        number: slot.number,
        name: slot.name,
        type: isQuestion ? 'question' : 'reward',
        data: isQuestion ? questionBoxesMap[slot.number] : rewardData,
        image: BOX_IMAGES[slot.number - 1] || BOX_IMAGES[0],
        left: slot.left,
        top: slot.top,
        delay: (slot.number * 0.15).toFixed(2),
        isOpened: false
      };
    });

    this.renderBoxes();
  }

  shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  renderBoxes() {
    const container = document.getElementById('boxesContainer');
    if (!container) return;
    container.innerHTML = '';

    this.boxes.forEach((box) => {
      const boxEl = document.createElement('div');
      boxEl.className = 'gift-box-item';
      boxEl.id = box.uid;
      boxEl.style.left = `${box.left}%`;
      boxEl.style.top = `${box.top}%`;
      boxEl.style.animationDelay = `${box.delay}s`;

      boxEl.innerHTML = `
        <div class="box-number-badge">${box.name || box.number}</div>
        <div class="box-sparkles">✨</div>
        <img src="${box.image}" class="box-image" alt="Hộp quà ${box.name || box.number}" />
      `;

      boxEl.addEventListener('click', () => {
        this.onBoxClick(box.uid);
      });

      container.appendChild(boxEl);
    });
  }

  onBoxClick(uid) {
    const box = this.boxes.find(b => b.uid === uid);
    if (!box || box.isOpened) return;

    box.isOpened = true;
    this.totalOpenedCount++;
    this.currentOpenedBoxUid = uid;

    try {
      if (window.soundSystem && typeof window.soundSystem.playBoxOpen === 'function') {
        window.soundSystem.playBoxOpen();
      }
    } catch (e) {
      console.warn('Audio error:', e);
    }

    if (box.type === 'reward') {
      setTimeout(() => {
        try {
          if (window.soundSystem && typeof window.soundSystem.playPowerFanfare === 'function') {
            window.soundSystem.playPowerFanfare();
          }
        } catch (e) { }
      }, 150);
      this.showRewardModal(box.data);
    } else {
      setTimeout(() => {
        try {
          if (window.soundSystem && typeof window.soundSystem.playQuestionChime === 'function') {
            window.soundSystem.playQuestionChime();
          }
        } catch (e) { }
      }, 150);
      this.showQuestionModal(box.data, box.number);
    }
  }

  showRewardModal(rewardData) {
    const modal = document.getElementById('powerModal');
    const content = document.getElementById('powerModalContent');
    const desc = (rewardData && rewardData.description)
      ? rewardData.description
      : 'Quá hay! Em được nhận một phần quà :)))';

    content.innerHTML = `
      <div class="power-card">
        <div class="power-big-icon">🎁</div>
        <div class="power-desc-box">
          <p class="power-description">
            ${desc}
          </p>
        </div>
        <button class="action-btn power-continue-btn" onclick="game.completeReward()">
          Tiếp tục ➔
        </button>
      </div>
    `;

    modal.classList.add('active');
  }

  completeReward() {
    const modal = document.getElementById('powerModal');
    if (modal) modal.classList.remove('active');
    this.finishBoxTurn();
  }

  showQuestionModal(questionData, boxNumber) {
    if (!questionData) {
      this.showRewardModal();
      return;
    }
    const modal = document.getElementById('questionModal');
    const content = document.getElementById('questionModalContent');

    content.innerHTML = `
      <div class="question-card">
        <div class="question-body">
          <div class="question-text" id="questionText">
            ${questionData.question}
          </div>
        </div>

        <!-- Teacher Hint Toggle -->
        <div class="teacher-hint-container">
          <button class="hint-toggle-btn" onclick="game.toggleHint()">
            💡 Gợi ý câu trả lời
          </button>
          <div id="hintContent" class="hint-content">
            <strong>Đáp án gợi ý:</strong> ${questionData.hint}
          </div>
        </div>

        <div class="modal-actions">
          <button class="action-btn complete-question-btn" onclick="game.completeQuestion()">
            Tiếp tục ➔
          </button>
        </div>
      </div>
    `;

    modal.classList.add('active');
  }

  toggleHint() {
    const hint = document.getElementById('hintContent');
    if (hint) {
      hint.classList.toggle('active');
    }
  }

  completeQuestion() {
    const modal = document.getElementById('questionModal');
    if (modal) modal.classList.remove('active');
    this.answeredQuestionsCount++;
    this.finishBoxTurn();
  }

  finishBoxTurn() {
    // 1. VANISH THE CURRENT OPENED BOX COMPLETELY
    if (this.currentOpenedBoxUid) {
      const openedEl = document.getElementById(this.currentOpenedBoxUid);
      if (openedEl) {
        openedEl.classList.add('vanished');
        setTimeout(() => {
          if (openedEl.parentNode) openedEl.parentNode.removeChild(openedEl);
        }, 500);
      }
      this.boxes = this.boxes.filter(b => b.uid !== this.currentOpenedBoxUid);
      this.currentOpenedBoxUid = null;
    }

    // 2. Play subtle chime sound
    try {
      if (window.soundSystem && typeof window.soundSystem.playShuffleSound === 'function') {
        window.soundSystem.playShuffleSound();
      }
    } catch (e) {
      console.warn('Shuffle sound error:', e);
    }

    // 3. CHECK VICTORY: Triple fail-safe check
    // Trigger victory if this.boxes is empty OR all 5 boxes opened OR 0 unvanished boxes left in DOM
    const remainingInDOM = document.querySelectorAll('.gift-box-item:not(.vanished)').length;
    if (this.boxes.length === 0 || this.totalOpenedCount >= 5 || remainingInDOM === 0) {
      setTimeout(() => {
        this.triggerVictory();
      }, 350);
    }
  }

  triggerVictory() {
    console.log('🎉 TRIGGERING GRAND VICTORY MODAL 🎉');

    try {
      if (window.soundSystem && typeof window.soundSystem.playVictoryCheer === 'function') {
        window.soundSystem.playVictoryCheer();
      }
    } catch (e) {
      console.warn(e);
    }

    // Hide any other active modals to avoid visual collisions
    ['questionModal', 'powerModal', 'instructionModal', 'settingsModal'].forEach(id => {
      const m = document.getElementById(id);
      if (m) m.classList.remove('active');
    });

    const modal = document.getElementById('victoryModal');
    if (modal) {
      modal.classList.add('active');
      modal.style.setProperty('display', 'flex', 'important');
      modal.style.setProperty('opacity', '1', 'important');
      modal.style.setProperty('pointer-events', 'auto', 'important');
      modal.style.setProperty('visibility', 'visible', 'important');
      modal.style.setProperty('z-index', '999999', 'important');
    }

    try {
      if (window.confettiCannon && typeof window.confettiCannon.start === 'function') {
        window.confettiCannon.start();
      }
    } catch (e) {
      console.warn(e);
    }
  }

  resetGame() {
    const victoryModal = document.getElementById('victoryModal');
    if (victoryModal) {
      victoryModal.classList.remove('active');
      victoryModal.style.removeProperty('display');
      victoryModal.style.removeProperty('opacity');
      victoryModal.style.removeProperty('pointer-events');
      victoryModal.style.removeProperty('visibility');
      victoryModal.style.removeProperty('z-index');
    }

    const questionModal = document.getElementById('questionModal');
    if (questionModal) questionModal.classList.remove('active');

    const powerModal = document.getElementById('powerModal');
    if (powerModal) powerModal.classList.remove('active');

    const instructionModal = document.getElementById('instructionModal');
    if (instructionModal) instructionModal.classList.remove('active');

    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal) settingsModal.classList.remove('active');

    try {
      if (window.confettiCannon && typeof window.confettiCannon.stop === 'function') {
        window.confettiCannon.stop();
      }
    } catch (e) { }

    this.initGame();
  }
}

// Global Game Instance
window.game = new ChristmasGame();
