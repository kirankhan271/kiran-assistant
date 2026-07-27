// ============================================================
// Voice Input Module - Web Speech API
// ============================================================

const VoiceInput = {
  recognition: null,
  isRecording: false,

  // Initialize voice input
  init() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (!voiceBtn) return;

    // Check browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      voiceBtn.title = 'Voice input not supported in this browser';
      voiceBtn.style.opacity = '0.3';
      voiceBtn.style.cursor = 'not-allowed';
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';

    // Handle results
    this.recognition.onresult = (event) => {
      const messageInput = document.getElementById('messageInput');
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        messageInput.value = finalTranscript;
        autoResize(messageInput);
        document.getElementById('sendBtn').disabled = false;
      } else if (interimTranscript) {
        messageInput.value = interimTranscript;
        messageInput.placeholder = 'Listening...';
      }
    };

    // Handle end
    this.recognition.onend = () => {
      this.isRecording = false;
      voiceBtn.classList.remove('recording');
      const messageInput = document.getElementById('messageInput');
      messageInput.placeholder = "Ask Kiran's AI anything...";
    };

    // Handle error
    this.recognition.onerror = (event) => {
      this.isRecording = false;
      voiceBtn.classList.remove('recording');
      
      if (event.error === 'not-allowed') {
        showToast('Microphone access denied. Please allow microphone access.', 'warning');
      } else if (event.error !== 'aborted') {
        showToast('Voice recognition error. Please try again.', 'error');
      }
    };

    // Toggle recording on click
    voiceBtn.addEventListener('click', () => this.toggle());
  },

  // Toggle recording
  toggle() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (!this.recognition) return;

    if (this.isRecording) {
      this.recognition.stop();
      this.isRecording = false;
      voiceBtn.classList.remove('recording');
    } else {
      try {
        this.recognition.start();
        this.isRecording = true;
        voiceBtn.classList.add('recording');
        
        const messageInput = document.getElementById('messageInput');
        messageInput.placeholder = '🎤 Listening...';
        messageInput.value = '';
        
        showToast('🎤 Listening... Speak now!', 'info', 2000);
      } catch (error) {
        console.error('Voice start error:', error);
      }
    }
  }
};
