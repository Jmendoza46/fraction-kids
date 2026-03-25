/* results.js — Results display screen */
(function() {
  'use strict';

  App.registerScreen('results', function(container) {
    var result = State.getSessionResult();
    if (!result) {
      container.innerHTML = '<div class="card text-center mt-24"><p>No results to show.</p><a href="#/home" class="btn btn-primary mt-12">Go Home</a></div>';
      return;
    }

    var html = '<div class="animate-in">';

    // Hero section
    html += '<div class="results-hero">';

    if (result.type === 'test' && result.grade) {
      var gradeClass = 'grade-' + result.grade.toLowerCase();
      html += '<div class="results-grade ' + gradeClass + '">' + result.grade + '</div>';
      html += '<div class="results-label">Test Grade</div>';
    } else {
      // Practice — show topic info
      html += '<div style="font-size:3rem;">' + (result.topicIcon || '🎯') + '</div>';
      html += '<div class="results-label" style="font-size:1.1rem;font-weight:700;margin-top:8px;">' + (result.topicName || 'Practice') + '</div>';
    }

    // Stars display
    var earnedStars = result.stars || 0;
    var maxStars = result.maxStars || 30;
    html += '<div class="stars-display stars-large mt-12" style="display:flex;justify-content:center;">';
    var bigStars = 3;
    var starsPerBig = Math.floor(maxStars / 3);
    for (var i = 0; i < bigStars; i++) {
      var threshold = (i + 1) * starsPerBig;
      html += '<span class="' + (earnedStars >= threshold ? 'star-earned' : 'star-empty') + '">★</span>';
    }
    html += '</div>';

    html += '</div>';

    // Stats grid
    html += '<div class="results-stats">';
    html += '<div class="results-stat"><div class="results-stat-value">' + result.correct + '/' + result.total + '</div><div class="results-stat-label">Correct</div></div>';
    html += '<div class="results-stat"><div class="results-stat-value">' + result.accuracy + '%</div><div class="results-stat-label">Accuracy</div></div>';
    html += '<div class="results-stat"><div class="results-stat-value">⭐ ' + earnedStars + '</div><div class="results-stat-label">Stars</div></div>';
    html += '</div>';

    // Test-specific: time and per-topic breakdown
    if (result.type === 'test') {
      html += '<div class="card">';
      html += '<div class="card-title">Test Details</div>';
      html += '<div class="card-subtitle">Time: ' + (result.elapsedFormatted || '--') + '</div>';

      if (result.perTopicResults) {
        html += '<div class="mt-12">';
        Object.keys(result.perTopicResults).forEach(function(tid) {
          var r = result.perTopicResults[tid];
          var topic = FractionData.getTopicById(tid);
          if (!topic) { return; }
          var topicPct = r.total > 0 ? Math.round((r.correct / r.total) * 100) : 0;
          html += '<div class="mastery-item">';
          html += '<div class="mastery-icon">' + topic.icon + '</div>';
          html += '<div class="mastery-info">';
          html += '<div class="mastery-name">' + topic.name + '</div>';
          html += '<div class="mastery-bar"><div class="mastery-bar-fill" style="width:' + topicPct + '%;background:' + (topicPct >= 80 ? 'var(--green)' : topicPct >= 50 ? 'var(--amber)' : 'var(--red)') + ';"></div></div>';
          html += '</div>';
          html += '<div class="mastery-stars">' + r.correct + '/' + r.total + '</div>';
          html += '</div>';
        });
        html += '</div>';
      }
      html += '</div>';
    }

    // Encouragement message
    html += '<div class="card text-center">';
    if (result.accuracy >= 90) {
      html += '<div style="font-size:2rem;">🏆</div>';
      html += '<div class="font-bold">Outstanding!</div>';
      html += '<div class="text-sm text-secondary">You really know your fractions!</div>';
    } else if (result.accuracy >= 70) {
      html += '<div style="font-size:2rem;">💪</div>';
      html += '<div class="font-bold">Great Job!</div>';
      html += '<div class="text-sm text-secondary">Keep practicing to master this topic!</div>';
    } else if (result.accuracy >= 50) {
      html += '<div style="font-size:2rem;">📚</div>';
      html += '<div class="font-bold">Getting There!</div>';
      html += '<div class="text-sm text-secondary">Review the lesson and try again!</div>';
    } else {
      html += '<div style="font-size:2rem;">🌱</div>';
      html += '<div class="font-bold">Keep Learning!</div>';
      html += '<div class="text-sm text-secondary">Go back to the lesson and study the examples. You\'ll get it!</div>';
    }
    html += '</div>';

    // Action buttons
    html += '<div class="btn-group mt-16" style="flex-direction:column;padding-bottom:16px;">';
    if (result.type === 'practice' && result.topicId) {
      html += '<a href="#/practice/' + result.topicId + '" class="btn btn-primary btn-full">Try Again</a>';
      html += '<a href="#/lesson/' + result.topicId + '" class="btn btn-outline btn-full">Review Lesson</a>';
    } else {
      html += '<a href="#/test" class="btn btn-amber btn-full">Take Another Test</a>';
    }
    html += '<a href="#/home" class="btn btn-outline btn-full">Home</a>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  });
})();
