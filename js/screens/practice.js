/* practice.js — Practice exercise engine (handles all 5 exercise types) */
(function() {
  'use strict';

  var QUESTION_COUNT = 10;

  App.registerScreen('practice', function(container, topicId) {
    var topic = FractionData.getTopicById(topicId);
    if (!topic) {
      container.innerHTML = '<div class="card text-center mt-24"><p>Topic not found.</p><a href="#/topics" class="btn btn-primary mt-12">Back</a></div>';
      return;
    }

    var problems = [];
    for (var i = 0; i < QUESTION_COUNT; i++) {
      problems.push(FractionData.generateProblem(topicId));
    }

    var currentIndex = 0;
    var correctCount = 0;
    var totalStars = 0;
    var attempts = 0; // attempts on current question

    function renderQuestion() {
      var prob = problems[currentIndex];
      if (!prob) { return; }
      attempts = 0;

      var html = '<div class="animate-in">';

      // Header
      html += '<div class="question-header">';
      html += '<div class="question-counter">Question ' + (currentIndex + 1) + ' of ' + QUESTION_COUNT + '</div>';
      html += '<div style="color:' + topic.color + ';font-weight:700;">' + topic.icon + ' ' + topic.name + '</div>';
      html += '</div>';

      // Progress bar
      var pct = Math.round((currentIndex / QUESTION_COUNT) * 100);
      html += '<div class="progress-bar-container">';
      html += '<div class="progress-bar"><div class="progress-bar-fill" style="width:' + pct + '%;"></div></div>';
      html += '</div>';

      // Question
      html += '<div class="question-text">' + (prob.questionHTML || prob.question) + '</div>';

      // Visual (fraction bar)
      if (prob.visual && prob.visual.type === 'fraction_bar') {
        html += FractionData.fractionBarHTML(prob.visual.numerator, prob.visual.denominator);
      }

      // Render by type
      html += '<div id="exercise-area">';
      html += renderExercise(prob);
      html += '</div>';

      // Feedback + Next
      html += '<div id="feedback-area"></div>';
      html += '<div id="next-area"></div>';

      html += '</div>';
      container.innerHTML = html;

      bindExercise(prob);
    }

    function renderExercise(prob) {
      switch (prob.type) {
        case 'multiple_choice': return renderMC(prob);
        case 'fill_blank': return renderFillBlank(prob);
        case 'compare': return renderCompare(prob);
        case 'order': return renderOrder(prob);
        case 'step_solver': return renderStepSolver(prob);
        default: return renderMC(prob);
      }
    }

    function renderMC(prob) {
      var html = '<div class="option-grid">';
      (prob.choices || []).forEach(function(ch, idx) {
        html += '<button class="option-btn" data-choice="' + escapeAttr(ch) + '" data-idx="' + idx + '">' + ch + '</button>';
      });
      html += '</div>';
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
        html += '<div class="order-slot-value" id="slot-val-' + i + '">Tap a fraction below</div>';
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

    function renderStepSolver(prob) {
      // Show steps, then MC for final answer
      var html = '<div class="step-display">';
      (prob.steps || []).forEach(function(step, idx) {
        html += '<div class="step-item">';
        html += '<div class="step-number">' + (idx + 1) + '</div>';
        html += '<div class="step-text">' + step + '</div>';
        html += '</div>';
      });
      html += '</div>';
      html += '<div class="section-title mt-12">What is the answer?</div>';
      html += '<div class="option-grid">';
      (prob.choices || []).forEach(function(ch, idx) {
        html += '<button class="option-btn" data-choice="' + escapeAttr(ch) + '" data-idx="' + idx + '">' + ch + '</button>';
      });
      html += '</div>';
      return html;
    }

    function bindExercise(prob) {
      switch (prob.type) {
        case 'multiple_choice':
        case 'step_solver':
          bindMC(prob);
          break;
        case 'fill_blank':
          bindFillBlank(prob);
          break;
        case 'compare':
          bindCompare(prob);
          break;
        case 'order':
          bindOrder(prob);
          break;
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

          if (!isCorrect) {
            btn.classList.add('incorrect');
          }
          if (isCorrect && attempts === 1) {
            btn.classList.add('correct');
          }

          showFeedback(isCorrect, prob);
        });
      });
    }

    function bindFillBlank(prob) {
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
      input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { check(); }
      });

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

          if (isCorrect) {
            btn.classList.add('correct');
          } else {
            btn.classList.add('incorrect');
            buttons.forEach(function(b) {
              if (b.getAttribute('data-symbol') === prob.answer) {
                b.classList.add('correct');
              }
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
          if (slotVal) {
            slotVal.textContent = frac;
            slotVal.classList.add('filled');
          }

          if (placed.length === prob.answer.length) {
            submitBtn.classList.remove('hidden');
          }
        });
      });

      if (submitBtn) {
        submitBtn.addEventListener('click', function() {
          attempts++;
          var isCorrect = placed.join(',') === prob.answer.join(',');

          choiceBtns.forEach(function(btn) { btn.disabled = true; });
          submitBtn.disabled = true;

          // Color the slots
          placed.forEach(function(frac, idx) {
            var slotVal = container.querySelector('#slot-val-' + idx);
            if (slotVal) {
              if (frac === prob.answer[idx]) {
                slotVal.style.color = 'var(--green)';
              } else {
                slotVal.style.color = 'var(--red)';
              }
            }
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

      var starsHtml = '';
      for (var s = 0; s < 3; s++) {
        starsHtml += '<span class="' + (s < stars ? 'star-earned' : 'star-empty') + '">★</span>';
      }

      var feedbackHtml = '<div class="feedback ' + (isCorrect ? 'feedback-correct' : 'feedback-wrong') + ' animate-slide-up">';
      feedbackHtml += '<div style="display:flex;align-items:center;justify-content:space-between;">';
      feedbackHtml += '<span>' + (isCorrect ? 'Correct!' : 'Not quite.') + '</span>';
      feedbackHtml += '<span class="stars-display">' + starsHtml + '</span>';
      feedbackHtml += '</div>';
      feedbackHtml += '</div>';

      if (prob.explanation) {
        feedbackHtml += '<div class="explanation-box' + (isCorrect ? '' : ' wrong') + '">' + prob.explanation + '</div>';
      }

      feedbackArea.innerHTML = feedbackHtml;

      var isLast = currentIndex >= QUESTION_COUNT - 1;
      nextArea.innerHTML = '<button class="btn ' + (isLast ? 'btn-amber' : 'btn-primary') + ' btn-full mt-12" id="next-btn">' + (isLast ? 'See Results →' : 'Next Question →') + '</button>';

      container.querySelector('#next-btn').addEventListener('click', function() {
        if (isLast) {
          finishPractice();
        } else {
          currentIndex++;
          renderQuestion();
        }
      });
    }

    function finishPractice() {
      var accuracy = QUESTION_COUNT > 0 ? Math.round((correctCount / QUESTION_COUNT) * 100) : 0;

      State.updateTopicProgress(topicId, correctCount, QUESTION_COUNT, totalStars);
      State.updateStreak();

      State.setSessionResult({
        type: 'practice',
        topicId: topicId,
        topicName: topic.name,
        topicIcon: topic.icon,
        correct: correctCount,
        total: QUESTION_COUNT,
        stars: totalStars,
        accuracy: accuracy,
        maxStars: QUESTION_COUNT * 3
      });

      window.location.hash = '#/results';
    }

    function escapeAttr(str) {
      return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Start
    renderQuestion();
  });
})();
