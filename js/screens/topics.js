/* topics.js — Topic grid screen */
(function() {
  'use strict';

  App.registerScreen('topics', function(container) {
    var state = State.get();
    var html = '<div class="animate-in">';
    html += '<div class="screen-title">Topics</div>';
    html += '<div class="topic-grid">';

    FractionData.TOPICS.forEach(function(topic) {
      var tp = state.topicProgress[topic.id] || { completed: 0, correct: 0, total: 0, stars: 0 };
      var pct = tp.total > 0 ? Math.round((tp.correct / tp.total) * 100) : 0;
      var isMastered = tp.total > 0 && pct >= 80 && tp.completed >= 1;

      html += '<div class="topic-card' + (isMastered ? ' mastered' : '') + '" onclick="window.location.hash=\'#/lesson/' + topic.id + '\'" style="border-top:3px solid ' + topic.color + ';">';
      html += '<div class="topic-icon">' + topic.icon + '</div>';
      html += '<div class="topic-name">' + topic.name + '</div>';
      html += '<div class="topic-progress-bar"><div class="topic-progress-fill" style="width:' + pct + '%;background:' + topic.color + ';"></div></div>';
      if (tp.stars > 0) {
        html += '<div class="topic-stars">⭐ ' + tp.stars + '</div>';
      }
      html += '</div>';
    });

    html += '</div>';
    html += '</div>';
    container.innerHTML = html;
  });
})();
