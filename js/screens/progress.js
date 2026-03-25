/* progress.js — Per-topic mastery and overall stats */
(function() {
  'use strict';

  App.registerScreen('progress', function(container) {
    var state = State.get();
    var streak = State.getStreak();
    var mastered = State.getTopicsMastered();
    var weakTopics = State.getWeakTopics();

    // Calculate overall stats
    var totalCorrect = 0;
    var totalQuestions = 0;
    var totalTopicStars = 0;
    State.TOPIC_IDS.forEach(function(id) {
      var tp = state.topicProgress[id];
      if (tp) {
        totalCorrect += tp.correct;
        totalQuestions += tp.total;
        totalTopicStars += tp.stars;
      }
    });
    var overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

    var html = '<div class="animate-in">';
    html += '<div class="screen-title">Progress</div>';

    // Overall stats
    html += '<div class="stats-row">';
    html += '<div class="stat-box"><div class="stat-value">' + streak + '</div><div class="stat-label">Streak</div></div>';
    html += '<div class="stat-box"><div class="stat-value">⭐ ' + state.stars + '</div><div class="stat-label">Stars</div></div>';
    html += '<div class="stat-box"><div class="stat-value">' + overallAccuracy + '%</div><div class="stat-label">Accuracy</div></div>';
    html += '<div class="stat-box"><div class="stat-value">' + mastered + '/12</div><div class="stat-label">Mastered</div></div>';
    html += '</div>';

    // Overall progress bar
    html += '<div class="card">';
    html += '<div class="card-title">Overall Mastery</div>';
    var masteryPct = Math.round((mastered / 12) * 100);
    html += '<div class="progress-bar-container">';
    html += '<div class="progress-label">' + masteryPct + '% of topics mastered</div>';
    html += '<div class="progress-bar" style="height:12px;"><div class="progress-bar-fill" style="width:' + masteryPct + '%;height:100%;"></div></div>';
    html += '</div>';
    html += '</div>';

    // Weak areas
    if (weakTopics.length > 0) {
      html += '<div class="section-title mt-16">Needs Practice</div>';
      weakTopics.forEach(function(wid) {
        var t = FractionData.getTopicById(wid);
        var tp = state.topicProgress[wid];
        if (!t || !tp) { return; }
        var wpct = tp.total > 0 ? Math.round((tp.correct / tp.total) * 100) : 0;
        html += '<div class="weak-area" onclick="window.location.hash=\'#/practice/' + wid + '\'" style="cursor:pointer;">';
        html += '<div class="weak-area-label">Needs work — ' + wpct + '% accuracy</div>';
        html += '<div class="font-bold">' + t.icon + ' ' + t.name + '</div>';
        html += '</div>';
      });
    }

    // Per-topic mastery list
    html += '<div class="section-title mt-16">All Topics</div>';
    html += '<div class="card">';
    FractionData.TOPICS.forEach(function(topic) {
      var tp = state.topicProgress[topic.id] || { completed: 0, correct: 0, total: 0, stars: 0 };
      var pct = tp.total > 0 ? Math.round((tp.correct / tp.total) * 100) : 0;
      var isMastered2 = tp.total > 0 && pct >= 80 && tp.completed >= 1;
      var barColor;
      if (isMastered2) { barColor = 'var(--green)'; }
      else if (pct >= 50) { barColor = 'var(--amber)'; }
      else if (tp.total > 0) { barColor = 'var(--red)'; }
      else { barColor = 'var(--gray-300)'; }

      html += '<div class="mastery-item" onclick="window.location.hash=\'#/lesson/' + topic.id + '\'" style="cursor:pointer;">';
      html += '<div class="mastery-icon">' + topic.icon + '</div>';
      html += '<div class="mastery-info">';
      html += '<div class="mastery-name">' + topic.name + (isMastered2 ? ' ✅' : '') + '</div>';
      html += '<div class="mastery-bar"><div class="mastery-bar-fill" style="width:' + pct + '%;background:' + barColor + ';"></div></div>';
      html += '</div>';
      html += '<div class="mastery-stars">⭐ ' + tp.stars + '</div>';
      html += '</div>';
    });
    html += '</div>';

    // Summary stats card
    html += '<div class="card mt-16">';
    html += '<div class="card-title">Lifetime Stats</div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    html += '<div><span class="text-secondary text-sm">Questions Answered:</span><br><span class="font-bold">' + totalQuestions + '</span></div>';
    html += '<div><span class="text-secondary text-sm">Correct Answers:</span><br><span class="font-bold">' + totalCorrect + '</span></div>';
    html += '<div><span class="text-secondary text-sm">Total Stars:</span><br><span class="font-bold">⭐ ' + state.stars + '</span></div>';
    html += '<div><span class="text-secondary text-sm">Best Streak:</span><br><span class="font-bold">🔥 ' + state.streak.best + ' days</span></div>';
    html += '</div>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  });
})();
