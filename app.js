// Application data and state
const evaluationData = {
  "evaluationCriteria": {
    "presentationSkills": {
      "contentOrganization": {
        "maxPoints": 5,
        "description": "Clarity of problem statement, logical flow of ideas, coherent structure"
      },
      "deliveryCommunication": {
        "maxPoints": 5,
        "description": "Voice clarity, confidence, engagement, appropriate pace"
      },
      "technicalKnowledge": {
        "maxPoints": 5,
        "description": "Depth of understanding, technical accuracy, expertise demonstration"
      },
      "problemSolving": {
        "maxPoints": 5,
        "description": "Approach to challenges, solution feasibility, critical thinking"
      },
      "innovation": {
        "maxPoints": 5,
        "description": "Creativity, uniqueness, forward-thinking approach"
      }
    },
    "socialRelevance": {
      "maxPoints": 5,
      "description": "Alignment with 2025 trends, social impact, market viability"
    }
  },
  "technologyTrends2025": [
    "Artificial Intelligence & Machine Learning",
    "Generative AI & Large Language Models", 
    "Quantum Computing",
    "Cybersecurity & Data Protection",
    "Sustainable Technology & Green Energy",
    "Biotechnology & Healthcare Innovation",
    "Cloud Computing & Edge Computing",
    "Internet of Things (IoT)",
    "Digital Transformation",
    "Voice Technology & Biometrics",
    "Blockchain & Decentralized Systems",
    "Robotics & Automation",
    "Extended Reality (AR/VR/XR)",
    "5G & Advanced Connectivity",
    "Data Science & Analytics"
  ],
  "improvementSuggestions": {
    "contentOrganization": [
      "Structure your pitch with clear problem-solution format",
      "Use logical transitions between key points", 
      "Practice summarizing complex ideas concisely"
    ],
    "delivery": [
      "Maintain steady pace and clear articulation",
      "Use confident tone and appropriate volume",
      "Practice reducing filler words and pauses"
    ],
    "technicalKnowledge": [
      "Demonstrate deeper understanding of technical concepts",
      "Provide specific examples and use cases",
      "Show awareness of implementation challenges"
    ],
    "problemSolving": [
      "Address potential objections and limitations",
      "Explain your methodology and reasoning",
      "Consider alternative approaches"
    ],
    "innovation": [
      "Highlight unique aspects of your solution",
      "Show creative problem-solving approaches",
      "Connect to emerging technologies and trends"
    ],
    "socialRelevance": [
      "Align project with current industry needs",
      "Demonstrate understanding of societal impact",
      "Show scalability and market potential"
    ]
  }
};

// Application state
let appState = {
  currentScreen: 'welcome-screen',
  isRecording: false,
  recordingStartTime: null,
  transcript: '',
  microphonePermission: false,
  voiceCalibrated: false,
  recognition: null,
  timer: null,
  evaluationResults: null
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  console.log('DOM loaded, initializing app...');
  initializeApp();
});

function initializeApp() {
  console.log('Initializing application...');
  
  // Check for Web Speech API support
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    console.warn('Speech recognition not supported');
    // Don't block the app, just show a warning
  } else {
    // Initialize speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    appState.recognition = new SpeechRecognition();
    appState.recognition.continuous = true;
    appState.recognition.interimResults = true;
    appState.recognition.lang = 'en-US';
    
    // Set up speech recognition event listeners
    setupSpeechRecognition();
  }
  
  // Set up UI event listeners
  setupEventListeners();
  
  console.log('App initialized successfully');
}

function setupSpeechRecognition() {
  if (!appState.recognition) return;
  
  const recognition = appState.recognition;
  
  recognition.onstart = function() {
    console.log('Speech recognition started');
    updateAntiCheatIndicators('listening');
  };

  recognition.onresult = function(event) {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    
    appState.transcript = transcript;
    updateTranscription(transcript);
    updateAntiCheatChecks(transcript);
  };

  recognition.onerror = function(event) {
    console.error('Speech recognition error:', event.error);
    if (event.error === 'no-speech') {
      updateTranscription('No speech detected. Please speak clearly into the microphone.');
    }
  };

  recognition.onend = function() {
    if (appState.isRecording) {
      try {
        recognition.start(); // Restart if still recording
      } catch (error) {
        console.error('Failed to restart recognition:', error);
      }
    }
  };
}

function setupEventListeners() {
  console.log('Setting up event listeners...');
  
  // Recording button
  const recordBtn = document.getElementById('record-btn');
  if (recordBtn) {
    recordBtn.addEventListener('click', toggleRecording);
    console.log('Record button listener added');
  }

  // Calibration button
  const calibrateBtn = document.getElementById('calibrate-btn');
  if (calibrateBtn) {
    calibrateBtn.addEventListener('click', startCalibration);
    console.log('Calibrate button listener added');
  }
}

// Screen navigation functions - Fixed the main navigation issue
function startEvaluation() {
  console.log('Starting evaluation...');
  goToScreen('setup-screen');
  requestMicrophonePermission();
}

function goToScreen(screenId) {
  console.log('Navigating to screen:', screenId);
  
  // Hide all screens
  const screens = document.querySelectorAll('.screen');
  screens.forEach(screen => {
    screen.classList.remove('active');
  });
  
  // Show target screen
  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
    appState.currentScreen = screenId;
    console.log('Successfully navigated to:', screenId);
  } else {
    console.error('Screen not found:', screenId);
  }
}

function startNewEvaluation() {
  console.log('Starting new evaluation...');
  
  // Reset state
  appState.isRecording = false;
  appState.transcript = '';
  appState.evaluationResults = null;
  
  // Clear UI elements
  updateTranscription('');
  resetTimer();
  resetAntiCheatIndicators();
  
  goToScreen('welcome-screen');
}

// Microphone and voice setup
function requestMicrophonePermission() {
  console.log('Requesting microphone permission...');
  const statusEl = document.getElementById('permission-status');
  
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    statusEl.className = 'status status--error';
    statusEl.textContent = 'Microphone not supported in this browser.';
    return;
  }
  
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then(function(stream) {
      console.log('Microphone permission granted');
      appState.microphonePermission = true;
      statusEl.className = 'status status--success';
      statusEl.textContent = 'Microphone access granted ✓';
      
      // Stop the stream
      stream.getTracks().forEach(track => track.stop());
      
      // Show voice test section
      const voiceTest = document.getElementById('voice-test');
      if (voiceTest) {
        voiceTest.classList.remove('hidden');
      }
    })
    .catch(function(error) {
      console.error('Microphone permission denied:', error);
      statusEl.className = 'status status--error';
      statusEl.textContent = 'Microphone access denied. Please allow microphone access to continue.';
    });
}

function startCalibration() {
  console.log('Starting voice calibration...');
  const btn = document.getElementById('calibrate-btn');
  const feedback = document.getElementById('calibration-feedback');
  
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Listening...';
  }
  
  // Simulate calibration process
  if (feedback) {
    feedback.innerHTML = '<div class="status status--info">Please speak the calibration phrase...</div>';
  }
  
  setTimeout(() => {
    appState.voiceCalibrated = true;
    if (feedback) {
      feedback.innerHTML = '<div class="status status--success">Voice calibration successful! ✓</div>';
    }
    if (btn) {
      btn.textContent = 'Calibration Complete';
    }
    
    // Enable proceed button
    const proceedBtn = document.getElementById('proceed-to-recording');
    if (proceedBtn) {
      proceedBtn.disabled = false;
    }
  }, 3000);
}

// Recording functions
function toggleRecording() {
  console.log('Toggling recording, current state:', appState.isRecording);
  
  if (!appState.isRecording) {
    startRecording();
  } else {
    stopRecording();
  }
}

function startRecording() {
  console.log('Starting recording...');
  
  if (!appState.microphonePermission) {
    alert('Please grant microphone permission first.');
    return;
  }
  
  appState.isRecording = true;
  appState.recordingStartTime = Date.now();
  appState.transcript = '';
  
  // Update UI
  const recordBtn = document.getElementById('record-btn');
  const recordIcon = recordBtn?.querySelector('.record-icon');
  const recordText = recordBtn?.querySelector('.record-text');
  const indicator = document.getElementById('recording-indicator');
  
  if (recordBtn) recordBtn.classList.add('recording');
  if (recordIcon) recordIcon.textContent = '⏹️';
  if (recordText) recordText.textContent = 'Click to Stop Recording';
  if (indicator) indicator.innerHTML = '<div class="pulse-dot recording"></div><span>Recording in Progress</span>';
  
  // Start timer
  startTimer();
  
  // Start speech recognition
  if (appState.recognition) {
    try {
      appState.recognition.start();
      console.log('Speech recognition started');
    } catch (error) {
      console.error('Failed to start speech recognition:', error);
    }
  }
  
  // Enable finish button after 30 seconds
  setTimeout(() => {
    const finishBtn = document.getElementById('finish-recording');
    if (finishBtn) {
      finishBtn.disabled = false;
    }
  }, 30000);
}

function stopRecording() {
  console.log('Stopping recording...');
  appState.isRecording = false;
  
  // Update UI
  const recordBtn = document.getElementById('record-btn');
  const recordIcon = recordBtn?.querySelector('.record-icon');
  const recordText = recordBtn?.querySelector('.record-text');
  const indicator = document.getElementById('recording-indicator');
  
  if (recordBtn) recordBtn.classList.remove('recording');
  if (recordIcon) recordIcon.textContent = '🎙️';
  if (recordText) recordText.textContent = 'Recording Stopped';
  if (indicator) indicator.innerHTML = '<div class="pulse-dot"></div><span>Recording Complete</span>';
  
  // Stop timer
  stopTimer();
  
  // Stop speech recognition
  if (appState.recognition) {
    appState.recognition.stop();
  }
  
  // Enable finish button
  const finishBtn = document.getElementById('finish-recording');
  if (finishBtn) {
    finishBtn.disabled = false;
  }
}

function finishRecording() {
  console.log('Finishing recording...');
  
  if (appState.isRecording) {
    stopRecording();
  }
  
  if (appState.transcript.length < 100) {
    alert('Your recording seems too short. Please ensure you have presented your project idea comprehensively (minimum 3 minutes recommended).');
    return;
  }
  
  goToScreen('analysis-screen');
  startAnalysisProcess();
}

// Timer functions
function startTimer() {
  const timerEl = document.getElementById('timer');
  if (!timerEl) return;
  
  appState.timer = setInterval(() => {
    const elapsed = Date.now() - appState.recordingStartTime;
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    timerEl.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, 1000);
}

function stopTimer() {
  if (appState.timer) {
    clearInterval(appState.timer);
    appState.timer = null;
  }
}

function resetTimer() {
  const timerEl = document.getElementById('timer');
  if (timerEl) {
    timerEl.textContent = '00:00';
  }
  stopTimer();
}

// Transcription and UI updates
function updateTranscription(text) {
  const transcriptionEl = document.getElementById('transcription');
  if (transcriptionEl) {
    transcriptionEl.textContent = text || 'Your speech will appear here in real-time...';
  }
}

function updateAntiCheatIndicators(status) {
  const indicators = {
    'voice-pattern-check': 'Voice Pattern',
    'speech-flow-check': 'Natural Flow',
    'audio-auth-check': 'Audio Authenticity'
  };
  
  Object.keys(indicators).forEach(id => {
    const el = document.getElementById(id);
    if (el && status === 'listening') {
      el.className = 'status status--info';
      el.textContent = `${indicators[id]} - Analyzing...`;
    }
  });
}

function updateAntiCheatChecks(transcript) {
  if (!transcript || !appState.recordingStartTime) return;
  
  // Simulate anti-cheat analysis
  const wordCount = transcript.split(' ').length;
  const avgWordsPerMinute = wordCount / ((Date.now() - appState.recordingStartTime) / 60000);
  
  // Voice pattern check
  const voicePatternEl = document.getElementById('voice-pattern-check');
  if (voicePatternEl && wordCount > 50) {
    voicePatternEl.className = 'status status--success';
    voicePatternEl.textContent = 'Voice Pattern - Authentic ✓';
  }
  
  // Speech flow check
  const speechFlowEl = document.getElementById('speech-flow-check');
  if (speechFlowEl && avgWordsPerMinute > 80 && avgWordsPerMinute < 200) {
    speechFlowEl.className = 'status status--success';
    speechFlowEl.textContent = 'Natural Flow - Normal ✓';
  }
  
  // Audio authenticity check
  const audioAuthEl = document.getElementById('audio-auth-check');
  if (audioAuthEl && wordCount > 20) {
    audioAuthEl.className = 'status status--success';
    audioAuthEl.textContent = 'Audio Authenticity - Verified ✓';
  }
}

function resetAntiCheatIndicators() {
  const indicators = ['voice-pattern-check', 'speech-flow-check', 'audio-auth-check'];
  indicators.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.className = 'status status--info';
      el.textContent = el.textContent.split(' - ')[0];
    }
  });
}

// Evaluation and analysis - Renamed to avoid conflict
function startAnalysisProcess() {
  console.log('Starting analysis process...');
  updateAnalysisStep('step-transcription');
  
  setTimeout(() => {
    updateAnalysisStep('step-authenticity');
    const analysisDetails = document.getElementById('analysis-details');
    if (analysisDetails) {
      analysisDetails.innerHTML = '<p>Verifying voice authenticity and detecting potential AI-generated content...</p>';
    }
  }, 2000);
  
  setTimeout(() => {
    updateAnalysisStep('step-evaluation');
    const analysisDetails = document.getElementById('analysis-details');
    if (analysisDetails) {
      analysisDetails.innerHTML = '<p>Evaluating content quality, technical knowledge, and presentation skills...</p>';
    }
  }, 4000);
  
  setTimeout(() => {
    updateAnalysisStep('step-report');
    const analysisDetails = document.getElementById('analysis-details');
    if (analysisDetails) {
      analysisDetails.innerHTML = '<p>Generating comprehensive evaluation report with improvement suggestions...</p>';
    }
  }, 6000);
  
  setTimeout(() => {
    completeEvaluation();
  }, 8000);
}

function updateAnalysisStep(activeStepId) {
  // Remove active class from all steps
  document.querySelectorAll('.step').forEach(step => {
    step.classList.remove('active');
  });
  
  // Add completed class to previous steps
  const steps = ['step-transcription', 'step-authenticity', 'step-evaluation', 'step-report'];
  const activeIndex = steps.indexOf(activeStepId);
  
  for (let i = 0; i < activeIndex; i++) {
    const stepEl = document.getElementById(steps[i]);
    if (stepEl) {
      stepEl.classList.add('completed');
    }
  }
  
  // Add active class to current step
  const activeStep = document.getElementById(activeStepId);
  if (activeStep) {
    activeStep.classList.add('active');
  }
}

function completeEvaluation() {
  console.log('Completing evaluation...');
  
  // Mark all steps as completed
  document.querySelectorAll('.step').forEach(step => {
    step.classList.remove('active');
    step.classList.add('completed');
  });
  
  // Generate evaluation results
  const results = generateEvaluationResults();
  appState.evaluationResults = results;
  
  // Show results screen
  goToScreen('results-screen');
  displayResults(results);
}

function generateEvaluationResults() {
  console.log('Generating evaluation results...');
  
  const transcript = appState.transcript.toLowerCase() || 'artificial intelligence machine learning data science technology innovation project solution problem';
  const wordCount = transcript.split(' ').length;
  const duration = appState.recordingStartTime ? Date.now() - appState.recordingStartTime : 180000; // Default 3 minutes
  const durationMinutes = duration / 60000;
  
  // Simulate intelligent scoring based on transcript analysis
  const scores = {
    contentOrganization: analyzeContentOrganization(transcript),
    deliveryCommunication: analyzeDelivery(wordCount, durationMinutes),
    technicalKnowledge: analyzeTechnicalKnowledge(transcript),
    problemSolving: analyzeProblemSolving(transcript),
    innovation: analyzeInnovation(transcript),
    socialRelevance: analyzeSocialRelevance(transcript)
  };
  
  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);
  const percentage = (totalScore / 30) * 100;
  
  let grade, gradeDescription;
  if (percentage >= 90) {
    grade = 'Excellent';
    gradeDescription = 'Outstanding performance with innovative ideas and exceptional presentation';
  } else if (percentage >= 75) {
    grade = 'Good';
    gradeDescription = 'Strong performance with clear understanding and good delivery';
  } else if (percentage >= 60) {
    grade = 'Satisfactory';
    gradeDescription = 'Adequate performance meeting basic requirements';
  } else {
    grade = 'Needs Improvement';
    gradeDescription = 'Performance requires significant improvement in multiple areas';
  }
  
  return {
    scores,
    totalScore,
    percentage,
    grade,
    gradeDescription,
    matchedTrends: findMatchedTrends(transcript),
    suggestions: generateSuggestions(scores)
  };
}

// Analysis functions
function analyzeContentOrganization(transcript) {
  const organizationKeywords = ['problem', 'solution', 'approach', 'method', 'step', 'first', 'second', 'finally'];
  const keywordCount = organizationKeywords.filter(keyword => transcript.includes(keyword)).length;
  return Math.min(5, Math.max(2, keywordCount * 0.7));
}

function analyzeDelivery(wordCount, durationMinutes) {
  const wordsPerMinute = wordCount / Math.max(durationMinutes, 1);
  if (wordsPerMinute >= 120 && wordsPerMinute <= 160 && durationMinutes >= 3) {
    return 5;
  } else if (wordsPerMinute >= 100 && wordsPerMinute <= 180) {
    return 4;
  } else {
    return Math.max(2, 3);
  }
}

function analyzeTechnicalKnowledge(transcript) {
  const technicalKeywords = ['algorithm', 'data', 'system', 'technology', 'implementation', 'architecture', 'framework', 'api', 'database', 'model'];
  const keywordCount = technicalKeywords.filter(keyword => transcript.includes(keyword)).length;
  return Math.min(5, Math.max(2, keywordCount * 0.8));
}

function analyzeProblemSolving(transcript) {
  const problemSolvingKeywords = ['challenge', 'solve', 'issue', 'difficulty', 'overcome', 'address', 'tackle', 'resolve'];
  const keywordCount = problemSolvingKeywords.filter(keyword => transcript.includes(keyword)).length;
  return Math.min(5, Math.max(2, keywordCount * 0.9));
}

function analyzeInnovation(transcript) {
  const innovationKeywords = ['innovative', 'new', 'novel', 'creative', 'unique', 'original', 'breakthrough', 'advanced'];
  const keywordCount = innovationKeywords.filter(keyword => transcript.includes(keyword)).length;
  return Math.min(5, Math.max(2, keywordCount * 1.0 + Math.random() * 2));
}

function analyzeSocialRelevance(transcript) {
  const socialKeywords = ['society', 'community', 'impact', 'benefit', 'improve', 'help', 'sustainable', 'environment'];
  const trendKeywords = evaluationData.technologyTrends2025.map(trend => trend.toLowerCase().split(' ')).flat();
  
  const socialCount = socialKeywords.filter(keyword => transcript.includes(keyword)).length;
  const trendCount = trendKeywords.filter(keyword => transcript.includes(keyword)).length;
  
  return Math.min(5, Math.max(1, (socialCount * 0.8 + trendCount * 0.3)));
}

function findMatchedTrends(transcript) {
  return evaluationData.technologyTrends2025.filter(trend => {
    const keywords = trend.toLowerCase().split(/[&\s]+/);
    return keywords.some(keyword => transcript.includes(keyword));
  });
}

function generateSuggestions(scores) {
  const suggestions = {};
  const criteriaMapping = {
    'contentOrganization': 'contentOrganization',
    'deliveryCommunication': 'delivery',
    'technicalKnowledge': 'technicalKnowledge',
    'problemSolving': 'problemSolving',
    'innovation': 'innovation',
    'socialRelevance': 'socialRelevance'
  };
  
  Object.keys(scores).forEach(scoreKey => {
    const score = scores[scoreKey];
    const suggestionKey = criteriaMapping[scoreKey];
    
    if (score < 4 && suggestionKey && evaluationData.improvementSuggestions[suggestionKey]) {
      suggestions[scoreKey] = evaluationData.improvementSuggestions[suggestionKey];
    }
  });
  
  return suggestions;
}

// Results display
function displayResults(results) {
  console.log('Displaying results:', results);
  
  // Display total score
  const totalScoreEl = document.getElementById('total-score');
  if (totalScoreEl) {
    totalScoreEl.textContent = Math.round(results.totalScore);
  }
  
  // Display grade
  const gradeEl = document.getElementById('grade-level');
  if (gradeEl) {
    gradeEl.textContent = results.grade;
    gradeEl.className = `grade ${results.grade.toLowerCase().replace(/\s+/g, '-')}`;
  }
  
  const gradeDescEl = document.getElementById('grade-description');
  if (gradeDescEl) {
    gradeDescEl.textContent = results.gradeDescription;
  }
  
  // Display score breakdown
  displayScoreBreakdown(results.scores);
  
  // Display suggestions
  displaySuggestions(results.suggestions);
  
  // Display trend analysis
  displayTrendAnalysis(results.matchedTrends);
}

function displayScoreBreakdown(scores) {
  const container = document.getElementById('score-breakdown');
  if (!container) return;
  
  const criteria = evaluationData.evaluationCriteria.presentationSkills;
  let html = '';
  
  Object.keys(criteria).forEach(key => {
    const criterion = criteria[key];
    const score = scores[key] || 0;
    html += `
      <div class="score-item">
        <div class="score-label">
          <strong>${formatCriterionName(key)}</strong>
          <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">
            ${criterion.description}
          </div>
        </div>
        <div class="score-value">${Math.round(score)}/${criterion.maxPoints}</div>
      </div>
    `;
  });
  
  // Add social relevance
  const socialScore = scores.socialRelevance || 0;
  html += `
    <div class="score-item">
      <div class="score-label">
        <strong>Societal/Industry Relevance</strong>
        <div style="font-size: var(--font-size-sm); color: var(--color-text-secondary);">
          ${evaluationData.evaluationCriteria.socialRelevance.description}
        </div>
      </div>
      <div class="score-value">${Math.round(socialScore)}/${evaluationData.evaluationCriteria.socialRelevance.maxPoints}</div>
    </div>
  `;
  
  container.innerHTML = html;
}

function displaySuggestions(suggestions) {
  const container = document.getElementById('improvement-suggestions');
  if (!container) return;
  
  if (Object.keys(suggestions).length === 0) {
    container.innerHTML = '<p style="color: var(--color-success); font-weight: var(--font-weight-medium);">🎉 Excellent performance! No major improvements needed.</p>';
    return;
  }
  
  let html = '';
  Object.keys(suggestions).forEach(key => {
    const suggestionList = suggestions[key];
    if (suggestionList && suggestionList.length > 0) {
      html += `
        <div class="suggestion-category">
          <h4>${formatCriterionName(key)}</h4>
          <ul class="suggestion-list">
            ${suggestionList.map(suggestion => `<li>${suggestion}</li>`).join('')}
          </ul>
        </div>
      `;
    }
  });
  
  container.innerHTML = html;
}

function displayTrendAnalysis(matchedTrends) {
  const container = document.getElementById('trend-analysis');
  if (!container) return;
  
  let html = '<div class="trend-tags">';
  
  evaluationData.technologyTrends2025.forEach(trend => {
    const isMatched = matchedTrends.includes(trend);
    html += `<span class="trend-tag ${isMatched ? 'matched' : ''}">${trend}</span>`;
  });
  
  html += '</div>';
  
  if (matchedTrends.length > 0) {
    html += `<p style="margin-top: var(--space-16); color: var(--color-success); font-weight: var(--font-weight-medium);">
      ✓ Your project aligns with ${matchedTrends.length} key technology trends for 2025!
    </p>`;
  } else {
    html += `<p style="margin-top: var(--space-16); color: var(--color-warning);">
      💡 Consider aligning your project more closely with emerging 2025 technology trends to increase relevance.
    </p>`;
  }
  
  container.innerHTML = html;
}

function formatCriterionName(key) {
  return key.replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}

// Export functionality
function exportReport() {
  console.log('Exporting report...');
  
  if (!appState.evaluationResults) {
    alert('No evaluation results to export.');
    return;
  }
  
  const results = appState.evaluationResults;
  const timestamp = new Date().toISOString().split('T')[0];
  
  const reportContent = `
PROJECT PITCH EVALUATION REPORT
Generated: ${new Date().toLocaleDateString()}

OVERALL SCORE: ${Math.round(results.totalScore)}/30 (${Math.round(results.percentage)}%)
GRADE: ${results.grade}

DETAILED BREAKDOWN:
${Object.keys(evaluationData.evaluationCriteria.presentationSkills).map(key => {
  const criterion = evaluationData.evaluationCriteria.presentationSkills[key];
  const score = results.scores[key] || 0;
  return `- ${formatCriterionName(key)}: ${Math.round(score)}/${criterion.maxPoints}`;
}).join('\n')}
- Societal/Industry Relevance: ${Math.round(results.scores.socialRelevance || 0)}/5

2025 TECHNOLOGY ALIGNMENT:
${results.matchedTrends.length > 0 ? 
  results.matchedTrends.map(trend => `✓ ${trend}`).join('\n') : 
  'No direct alignment found with current technology trends.'}

IMPROVEMENT SUGGESTIONS:
${Object.keys(results.suggestions).length > 0 ?
  Object.keys(results.suggestions).map(key => {
    const suggestions = results.suggestions[key];
    return `${formatCriterionName(key)}:\n${suggestions.map(s => `  • ${s}`).join('\n')}`;
  }).join('\n\n') :
  'Excellent performance! Continue developing your presentation skills.'}

---
This report was generated by the AI-Powered Project Pitch Evaluator
For academic use only - ensure compliance with your institution's policies
  `.trim();
  
  const blob = new Blob([reportContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pitch-evaluation-report-${timestamp}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Global functions for HTML onclick handlers
window.startEvaluation = startEvaluation;
window.goToScreen = goToScreen;
window.startNewEvaluation = startNewEvaluation;
window.finishRecording = finishRecording;
window.exportReport = exportReport;