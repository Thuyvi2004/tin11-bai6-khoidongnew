/**
 * Christmas Warm-up Game - Logic Controller
 * 10 scattered gift boxes with numbered badges (1 - 10)
 * 5 Questions + 5 Direct Rewards from Teacher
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
  },
  {
    id: 4,
    question: "Khi sao chép bài thuyết trình vào USB để mang lên lớp trình chiếu, em hoặc bạn bè từng gặp sự cố bất tiện nào?",
    hint: "Quên mang USB ở nhà, USB bị đầy dung lượng, rơi mất USB, hoặc máy tính phòng thực hành không nhận cổng cắm / nhiễm virus làm mất tệp,..."
  },
  {
    id: 5,
    question: "Khi em chia sẻ tài liệu cho bạn qua công cụ lưu trữ trực tuyến, nếu em chỉ muốn bạn đọc nội dung mà không thể tự ý sửa hay xóa dữ liệu trong tệp của em, em nên chọn chế độ chia sẻ nào?",
    hint: "Chọn chế độ Quyền chỉ xem (hoặc Người xem)."
  }
];

// 10 Custom Transparent PNG Gift Box Models
const BOX_IMAGES = [
  'assets/new_box_1.png',
  'assets/new_box_2.png',
  'assets/new_box_3.png',
  'assets/new_box_4.png',
  'assets/new_box_5.png',
  'assets/new_box_6.png',
  'assets/new_box_7.png',
  'assets/new_box_8.png',
  'assets/new_box_9.png',
  'assets/new_box_10.png'
];

// 10 Fixed Scattered Positioning Coordinates (Safe buffer away from Santa at top-left and Tree on right)
const SCATTERED_SLOTS = [
  // Top tier (safely right of Santa)
  { number: 1, left: 36, top: 20 },
  { number: 2, left: 53, top: 16 },
  { number: 3, left: 70, top: 22 },

  // Middle tier (safely below Santa, spreading wide)
  { number: 4, left: 14, top: 50 },
  { number: 5, left: 32, top: 48 },
  { number: 6, left: 51, top: 52 },
  { number: 7, left: 69, top: 48 },

  // Bottom tier (staggered in lower screen)
  { number: 8, left: 22, top: 78 },
  { number: 9, left: 42, top: 82 },
  { number: 10, left: 62, top: 76 }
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
    // 5 Hộp câu hỏi: 1, 2, 4, 7, 9
    // 5 Hộp nhận thưởng trực tiếp từ giáo viên: 3, 5, 6, 8, 10
    const questionBoxesMap = {
      1: QUESTIONS[0],
      2: QUESTIONS[1],
      4: QUESTIONS[2],
      7: QUESTIONS[3],
      9: QUESTIONS[4]
    };

    const rewardData = {
      icon: '🎁',
      description: 'Quá hay! Em được nhận một phần quà :)))'
    };

    // Tạo 10 hộp quà với vị trí, hình ảnh và nội dung hoàn toàn cố định
    this.boxes = SCATTERED_SLOTS.map((slot) => {
      const isQuestion = questionBoxesMap.hasOwnProperty(slot.number);
      return {
        uid: 'box-' + slot.number,
        number: slot.number,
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
        <div class="box-number-badge">${box.number}</div>
        <div class="box-sparkles">✨</div>
        <img src="${box.image}" class="box-image" alt="Hộp quà ${box.number}" />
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
    // Trigger victory if this.boxes is empty OR all 10 boxes opened OR 0 unvanished boxes left in DOM
    const remainingInDOM = document.querySelectorAll('.gift-box-item:not(.vanished)').length;
    if (this.boxes.length === 0 || this.totalOpenedCount >= 10 || remainingInDOM === 0) {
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
