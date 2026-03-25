/* test.js — 20-question mixed test from all topics */
(function() {
  'use strict';

  var TEST_COUNT = 20;

  App.registerScreen('test', function(container) {
    var weakTopics = State.getWeakTopics();
    var problems = FractionData.generateTestProblems(TEST_COUNT, weakTopics);

    var currentIndex = 0;
    var correctCount = 0;
    var totalStars = 0;
    var attempts = 0;
    var startTime = Date.now();
    var timerInterval = null;
    var perTopicResults = {};

    function formatTime(ms) {
      var secs = Math.floor(ms / 1000);
      var mins = Math.floor(secs / 60);
      secs = secs % 60;
      return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }

    function renderQuestion() {
      var prob = problems[currentIndex];
      if (!prob) { return; }
      attempts = 0;

      var topic = FractionData.getTopicById(prob.topicId);
      var topicLabel = topic ? topic.icon + ' ' + topic.name : '';

      var html = '<div class="animate-in">';

      // Header with timer
      html += '<div class="question-header">';
      html += '<div class="question-counter">Question ' + (currentIndex + 1) + ' of ' + TEST_COUNT + '</div>';
      html += '<div class="timer" id="test-timer">' + formatTime(Date.now() - startTime) + '</div>';
      html += '</div>';

      // Progress bar
      var pct = Math.round((currentIndex / TEST_COUNT) * 100);
      html += '<div class="progress-bar-container">';
      html += '<div class="progress-bar"><div class="progress-bar-fill amber" style="width:' + pct + '%;"></div></div>';
      html += '</div>';

      // Topic badge
      html += '<div class="text-xs text-secondary mb-8">' + topicLabel + '</div>';

      // Question
      html += '<div class="question-text">' + (prob.questionHTML || prob.question) + '</div>';

      // Visual
      if (prob.visual && prob.visual.type === 'fraction_bar') {
        html += FractionData.fractionBarHTML(prob.visual.numerator, prob.visual.denominator);
      }

      // Exercise area
      html += '<div id="exercise-area">';
      html += renderExerciseForTest(prob);
      html += '</div>';

      html += '<div id="feedback-area"></div>';
      html += '<div id="next-area"></div>';
      html += '</div>';

      container.innerHTML = html;
      bindExerciseForTest(prob);
      startTimer();
    }

    function startTimer() {
      if (timerInterval) { clearInterval(timerInterval); }
      timerInterval = setInterval(function() {
        var el = document.getElementById('test-timer');
        if (el) { el.textContent = formatTime(Date.now() - startTime); }
      }, 1000);
    }

    function renderExerciseForTest(prob) {
      switch (prob.type) {
        case 'compare': return renderCompare(prob);
        case 'order': return renderOrder(prob);
        case 'fill_blank': return renderFillBlank(prob);
        case 'step_solver':
        case 'multiple_choice':
        default:
          return renderMC(prob);
      }
    }

    function renderMC(prob) {
      var html = '<div class="option-grid">';
      (prob.choices || []).forEach(function(ch, idx) {
        html += '<button class="option-btn" data-choice="' + escapeAttr(ch) + '" data-idx="' + idx + '">' + ch + '</button>';
      });
      html += '</div>';
      if (prob.type === 'step_solver' && prob.steps) {
        var stepsHtml = '<div class="step-display mb-12">';
        prob.steps.forEach(function(step, idx) {
          stepsHtml += '<div class="step-item"><div class="step-number">' + (idx + 1) + '</div><div class="step-text">' + step + '</div></div>';
        });
        stepsHtml += '</div>';
        html = stepsHtml + '<div class="section-title">What is the answer?</div>' + html;
      }
      return html;
    }

    function renderFillBlank(prob) {
      var html = '<div class="text-center mt-16">';
      html += '<label class="text-sm font-bold text-secondary">' + (prob.inputLabel || 'Answer') + '</label><br>';
      html += '<input type="number" class="fraction-input" id="fill-input" autocomplete="off" inputmode="numeric" style="margin-top:8px;width:80px;height:48px;font-size:1.3rem;">';
      html += '<br><button class="btn btn-primary mt-12" id="fill-submit">Check Answer</button>';
      html += '</div>';
      return html;
    }

    function renderCompare(prob) {
      var html = '<div class="compare-display">';
      html += FractionData.fractionToHTML(prob.left.n, prob.left.d);
      html += '<div class="compare-question-mark" id="compare-symbol">?</div>';
      html += FractionData.fractionToHTML(prob.right.n, prob.right.d);
      html += '</div>';
      html += '<div class="compare-buttons">';
      ['<', '=', '>'].forEach(function(sym) {
        html += '<button class="compare-btn" data-symbol="' + sym + '">' + sym + '</button>';
      });
      html += '</div>';
      return html;
    }

    function renderOrder(prob) {
      var html = '<div class="order-slots" id="order-slots">';
      for (var i = 0; i < prob.answer.length; i++) {
        html += '<div class="order-slot" data-slot="' + i + '">';
        html += '<div class="order-slot-number">' + (i + 1) + '</div>';
        html += '<div class="order-slot-value" id="slot-val-' + i + '">Tap a fraction</div>';
        html += '</div>';
      }
      html += '</div>';
      html += '<div class="order-choices" id="order-choices">';
      prob.items.forEach(function(item) {
        html += '<button class="order-choice-btn" data-frac="' + escapeAttr(item) + '">' + item + '</button>';
      });
      html += '</div>';
      html += '<button class="btn btn-primary btn-full mt-12 hidden" id="order-submit">Check Order</button>';
      return html;
    }

    function bindExerciseForTest(prob) {
      switch (prob.type) {
        case 'multiple_choice':
        case 'step_solver':
          bindMC(prob); break;
        case 'fill_blank':
          bindFill(prob); break;
        case 'compare':
          bindCompare(prob); break;
        case 'order':
          bindOrder(prob); break;
      }
    }

    function bindMC(prob) {
      var buttons = container.querySelectorAll('.option-btn');
      buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (btn.disabled) { return; }
          attempts++;
          var chosen = btn.getAttribute('data-choice');
          var isCorrect = chosen === prob.answer;
          buttons.forEach(function(b) {
            b.disabled = true;
            if (b.getAttribute('data-choice') === prob.answer) {
              b.classList.add(isCorrect && b === btn ? 'correct' : 'show-correct');
            }
          });
          if (!isCorrect) { btn.classList.add('incorrect'); }
          showFeedback(isCorrect, prob);
        });
      });
    }

    function bindFill(prob) {
      var input = container.querySelector('#fill-input');
      var submitBtn = container.querySelector('#fill-submit');
      if (!input || !submitBtn) { return; }
      function check() {
        var val = input.value.trim();
        if (val === '') { return; }
        attempts++;
        var isCorrect = val === prob.answer;
        input.disabled = true;
        submitBtn.disabled = true;
        input.style.borderColor = isCorrect ? 'var(--green)' : 'var(--red)';
        showFeedback(isCorrect, prob);
      }
      submitBtn.addEventListener('click', check);
      input.addEventListener('keydown', function(e) { if (e.key === 'Enter') check(); });
      input.focus();
    }

    function bindCompare(prob) {
      var buttons = container.querySelectorAll('.compare-btn');
      var symbolEl = container.querySelector('#compare-symbol');
      buttons.forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (btn.disabled) { return; }
          attempts++;
          var chosen = btn.getAttribute('data-symbol');
          var isCorrect = chosen === prob.answer;
          buttons.forEach(function(b) { b.disabled = true; });
          if (isCorrect) { btn.classList.add('correct'); }
          else {
            btn.classList.add('incorrect');
            buttons.forEach(function(b) {
              if (b.getAttribute('data-symbol') === prob.answer) b.classList.add('correct');
            });
          }
          if (symbolEl) { symbolEl.textContent = prob.answer; }
          showFeedback(isCorrect, prob);
        });
      });
    }

    function bindOrder(prob) {
      var choiceBtns = container.querySelectorAll('.order-choice-btn');
      var submitBtn = container.querySelector('#order-submit');
      var placed = [];
      choiceBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
          if (btn.classList.contains('used')) { return; }
          var frac = btn.getAttribute('data-frac');
          placed.push(frac);
          btn.classList.add('used');
          var slotVal = container.querySelector('#slot-val-' + (placed.length - 1));
          if (slotVal) { slotVal.textContent = frac; slotVal.classList.add('filled'); }
          if (placed.length === prob.answer.length) { submitBtn.classList.remove('hidden'); }
        });
      });
      if (submitBtn) {
        submitBtn.addEventListener('click', function() {
          attempts++;
          var isCorrect = placed.join(',') === prob.answer.join(',');
          choiceBtns.forEach(function(b) { b.disabled = true; });
          submitBtn.disabled = true;
          placed.forEach(function(frac, idx) {
            var sv = container.querySelector('#slot-val-' + idx);
            if (sv) { sv.style.color = frac === prob.answer[idx] ? 'var(--green)' : 'var(--red)'; }
          });
          showFeedback(isCorrect, prob);
        });
      }
    }

    function showFeedback(isCorrect, prob) {
      var feedbackArea = container.querySelector('#feedback-area');
      var nextArea = container.querySelector('#next-area');
      if (!feedbackArea || !nextArea) { return; }

      var stars = 0;
      if (isCorrect) {
        if (attempts === 1) { stars = 3; }
        else if (attempts === 2) { stars = 1; }
        correctCount++;
      }
      totalStars += stars;

      // Track per-topic
      var tid = prob.topicId;
      if (!perTopicResults[tid]) { perTopicResults[tid] = { correct: 0, total: 0 }; }
      perTopicResults[tid].total++;
      if (isCorrect) { perTopicResults[tid].correct++; }

      var starsHtml = '';
      for (var s = 0; s < 3; s++) {
        starsHtml += '<span class="' + (s < stars ? 'star-earned' : 'star-empty') + '">★</span>';
      }

      var fhtml = '<div class="feedback ' + (isCorrect ? 'feedback-correct' : 'feedback-wrong') + ' animate-slide-up">';
      fhtml += '<div style="display:flex;align-items:center;justify-content:space-between;">';
      fhtml += '<span>' + (isCorrect ? 'Correct!' : 'Not quite.') + '</span>';
      fhtml += '<span class="stars-display">' + starsHtml + '</span>';
      fhtml += '</div></div>';

      if (prob.explanation) {
        fhtml += '<div class="explanation-box' + (isCorrect ? '' : ' wrong') + '">' + prob.explanation + '</div>';
      }
      feedbackArea.innerHTML = fhtml;

      var isLast = currentIndex >= TEST_COUNT - 1;
      nextArea.innerHTML = '<button class="btn ' + (isLast ? 'btn-amber' : 'btn-primary') + ' btn-full mt-12" id="next-btn">' + (isLast ? 'See Results →' : 'Next Question →') + '</button>';

      container.querySelector('#next-btn').addEventListener('click', function() {
        if (isLast) { finishTest(); }
        else { currentIndex++; renderQuestion(); }
      });
    }

    function finishTest() {
      if (timerInterval) { clearInterval(timerInterval); }
      var elapsed = Date.now() - startTime;
      var accuracy = TEST_COUNT > 0 ? Math.round((correctCount / TEST_COUNT) * 100) : 0;

      // Letter grade
      var grade;
      if (accuracy >= 90) { grade = 'A'; }
      else if (accuracy >= 80) { grade = 'B'; }
      else if (accuracy >= 70) { grade = 'C'; }
      else if (accuracy >= 60) { grade = 'D'; }
      else { grade = 'F'; }

      // Update per-topic progress
      Object.keys(perTopicResults).forEach(function(tid) {
        var r = perTopicResults[tid];
        // Distribute stars proportionally
        var topicStars = Math.round(totalStars * (r.total / TEST_COUNT));
        State.updateTopicProgress(tid, r.correct, r.total, topicStars);
      });
      State.updateStreak();

      State.setSessionResult({
        type: 'test',
        correct: correctCount,
        total: TEST_COUNT,
        stars: totalStars,
        accuracy: accuracy,
        grade: grade,
        elapsed: elapsed,
        elapsedFormatted: formatTime(elapsed),
        maxStars: TEST_COUNT * 3,
        perTopicResults: perTopicResults
      });

      window.location.hash = '#/results';
    }

    function escapeAttr(str) {
      return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    renderQuestion();
  });
})();
